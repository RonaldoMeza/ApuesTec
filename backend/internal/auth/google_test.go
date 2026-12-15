package auth

import (
	"context"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"math/big"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

func TestGoogleVerifier(t *testing.T) {
	key, _ := rsa.GenerateKey(rand.Reader, 2048)
	attacker, _ := rsa.GenerateKey(rand.Reader, 2048)

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"keys": []map[string]string{{
			"kid": "k1",
			"n":   base64.RawURLEncoding.EncodeToString(key.N.Bytes()),
			"e":   base64.RawURLEncoding.EncodeToString(big.NewInt(int64(key.E)).Bytes()),
		}}})
	}))
	defer server.Close()

	verifier := NewGoogleVerifier("client-1").(*googleVerifier)
	verifier.certsURL = server.URL

	sign := func(signer *rsa.PrivateKey, override jwt.MapClaims) string {
		claims := jwt.MapClaims{
			"iss": "https://accounts.google.com", "aud": "client-1", "sub": "123",
			"email": "Ana@Example.com", "email_verified": true,
			"exp": time.Now().Add(time.Hour).Unix(),
		}
		for k, value := range override {
			claims[k] = value
		}
		token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
		token.Header["kid"] = "k1"
		signed, err := token.SignedString(signer)
		if err != nil {
			t.Fatal(err)
		}
		return signed
	}

	identity, err := verifier.Verify(context.Background(), sign(key, nil))
	if err != nil {
		t.Fatalf("valid token rejected: %v", err)
	}
	if identity.Email != "ana@example.com" {
		t.Errorf("email not normalized: %s", identity.Email)
	}

	rejected := map[string]string{
		"forged signature": sign(attacker, nil),
		"wrong audience":   sign(key, jwt.MapClaims{"aud": "other"}),
		"wrong issuer":     sign(key, jwt.MapClaims{"iss": "https://evil.test"}),
		"expired":          sign(key, jwt.MapClaims{"exp": time.Now().Add(-time.Minute).Unix()}),
		"unverified email": sign(key, jwt.MapClaims{"email_verified": false}),
	}
	for name, token := range rejected {
		if _, err := verifier.Verify(context.Background(), token); err == nil {
			t.Errorf("%s: token accepted", name)
		}
	}
}
