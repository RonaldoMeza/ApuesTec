// Package ratelimit limita peticiones usando contadores con expiracion en Redis.
package ratelimit

import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
)

type Limiter interface {
	// Allow cuenta un intento y devuelve si sigue dentro del limite y cuanto esperar si no.
	Allow(ctx context.Context, key string, limit int, window time.Duration) (bool, time.Duration, error)
}

type redisLimiter struct {
	client *redis.Client
}

func NewRedis(client *redis.Client) Limiter {
	return &redisLimiter{client: client}
}

// El contador y su TTL se crean en un solo script para que nunca quede una clave eterna.
var incrementScript = redis.NewScript(`
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end
return {count, redis.call('PTTL', KEYS[1])}
`)

func (l *redisLimiter) Allow(ctx context.Context, key string, limit int, window time.Duration) (bool, time.Duration, error) {
	result, err := incrementScript.Run(ctx, l.client, []string{"rate_limit:" + key}, window.Milliseconds()).Int64Slice()
	if err != nil {
		return false, 0, fmt.Errorf("rate limit %s: %w", key, err)
	}
	return result[0] <= int64(limit), time.Duration(result[1]) * time.Millisecond, nil
}
