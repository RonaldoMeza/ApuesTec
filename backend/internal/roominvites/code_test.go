package roominvites

import (
	"strings"
	"testing"
)

func TestGenerateCode(t *testing.T) {
	code, err := generateCode()
	if err != nil {
		t.Fatal(err)
	}
	if len(code) != codeLength || strings.Trim(code, codeAlphabet) != "" {
		t.Errorf("unexpected code %q", code)
	}
}

func TestHashCodeNormalizes(t *testing.T) {
	if hashCode("abcd-efgh") != hashCode("ABCDEFGH") {
		t.Error("typed variants must match the same invite")
	}
}
