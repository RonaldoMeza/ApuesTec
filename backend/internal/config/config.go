package config

import (
	"errors"
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	AppName            string
	AppEnv             string
	AppPort            string
	APIPrefix          string
	FrontendURL        string
	CORSAllowedOrigins []string
	TrustedProxies     []string
	DatabaseURL        string
	RedisURL           string
	JWTAccessSecret    string
	JWTAccessTTL       time.Duration
	JWTRefreshTTL      time.Duration
	BcryptCost         int
	GoogleClientID     string
	CookieSecure       bool
	CookieSameSite     string
	LogLevel           string
	LoginMaxAttempts   int
	LoginLockMinutes   int
}

// Redes privadas donde vive Nginx; solo de ellas se acepta X-Forwarded-For.
const defaultTrustedProxies = "127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16"

func Load() (*Config, error) {
	var missing []string
	required := map[string]*string{
		"APP_NAME":          nil,
		"APP_ENV":           nil,
		"APP_PORT":          nil,
		"API_PREFIX":        nil,
		"FRONTEND_URL":      nil,
		"DATABASE_URL":      nil,
		"REDIS_URL":         nil,
		"JWT_ACCESS_SECRET": nil,
	}

	values := make(map[string]string, len(required))
	for key := range required {
		value := strings.TrimSpace(os.Getenv(key))
		if value == "" {
			missing = append(missing, key)
			continue
		}
		values[key] = value
	}

	if len(missing) > 0 {
		return nil, fmt.Errorf("missing required environment variables: %s", strings.Join(missing, ", "))
	}

	accessTTL, err := parseDurationEnv("JWT_ACCESS_TTL", time.Hour)
	if err != nil {
		return nil, err
	}

	refreshTTL, err := parseDurationEnv("JWT_REFRESH_TTL", 720*time.Hour)
	if err != nil {
		return nil, err
	}

	bcryptCost, err := parseIntEnv("BCRYPT_COST", 12)
	if err != nil {
		return nil, err
	}

	cookieSecure, err := parseBoolEnv("COOKIE_SECURE", false)
	if err != nil {
		return nil, err
	}

	loginMaxAttempts, err := parseIntEnv("LOGIN_MAX_ATTEMPTS", 5)
	if err != nil {
		return nil, err
	}

	loginLockMinutes, err := parseIntEnv("LOGIN_LOCK_MINUTES", 15)
	if err != nil {
		return nil, err
	}

	origins := splitCSV(getEnv("CORS_ALLOWED_ORIGINS", values["FRONTEND_URL"]))
	if len(origins) == 0 {
		return nil, errors.New("CORS_ALLOWED_ORIGINS must contain at least one origin")
	}

	if strings.TrimSpace(os.Getenv("APP_ENV")) == "production" {
		if len(values["JWT_ACCESS_SECRET"]) < 32 || strings.Contains(values["JWT_ACCESS_SECRET"], "change_me") {
			return nil, errors.New("JWT_ACCESS_SECRET must be a random value of at least 32 characters in production")
		}
		if !cookieSecure {
			return nil, errors.New("COOKIE_SECURE must be true in production")
		}
	}

	return &Config{
		AppName:            values["APP_NAME"],
		AppEnv:             values["APP_ENV"],
		AppPort:            values["APP_PORT"],
		APIPrefix:          values["API_PREFIX"],
		FrontendURL:        values["FRONTEND_URL"],
		CORSAllowedOrigins: origins,
		TrustedProxies:     splitCSV(getEnv("TRUSTED_PROXIES", defaultTrustedProxies)),
		DatabaseURL:        values["DATABASE_URL"],
		RedisURL:           values["REDIS_URL"],
		JWTAccessSecret:    values["JWT_ACCESS_SECRET"],
		JWTAccessTTL:       accessTTL,
		JWTRefreshTTL:      refreshTTL,
		BcryptCost:         bcryptCost,
		GoogleClientID:     os.Getenv("GOOGLE_CLIENT_ID"),
		CookieSecure:       cookieSecure,
		CookieSameSite:     getEnv("COOKIE_SAME_SITE", "Lax"),
		LogLevel:           getEnv("LOG_LEVEL", "info"),
		LoginMaxAttempts:   loginMaxAttempts,
		LoginLockMinutes:   loginLockMinutes,
	}, nil
}

func getEnv(key string, fallback string) string {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}
	return value
}

func splitCSV(value string) []string {
	parts := strings.Split(value, ",")
	items := make([]string, 0, len(parts))
	for _, part := range parts {
		item := strings.TrimSpace(part)
		if item != "" {
			items = append(items, item)
		}
	}
	return items
}

func parseDurationEnv(key string, fallback time.Duration) (time.Duration, error) {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback, nil
	}

	duration, err := time.ParseDuration(value)
	if err != nil {
		return 0, fmt.Errorf("invalid %s duration: %w", key, err)
	}
	return duration, nil
}

func parseIntEnv(key string, fallback int) (int, error) {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback, nil
	}

	parsed, err := strconv.Atoi(value)
	if err != nil {
		return 0, fmt.Errorf("invalid %s integer: %w", key, err)
	}
	return parsed, nil
}

func parseBoolEnv(key string, fallback bool) (bool, error) {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback, nil
	}

	parsed, err := strconv.ParseBool(value)
	if err != nil {
		return false, fmt.Errorf("invalid %s boolean: %w", key, err)
	}
	return parsed, nil
}
