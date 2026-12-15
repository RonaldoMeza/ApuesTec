package middleware

import (
	"log"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"

	"github.com/RonaldoMeza/ApuesTec/backend/internal/ratelimit"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/response"
)

// RateLimit limita por usuario autenticado o, si no lo hay, por IP.
// Si Redis no responde se deja pasar: el bloqueo por cuenta sigue en PostgreSQL.
func RateLimit(limiter ratelimit.Limiter, name string, limit int, window time.Duration) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		subject := "ip:" + ctx.ClientIP()
		if userID := ctx.GetString("userID"); userID != "" {
			subject = "user:" + userID
		}

		allowed, retryAfter, err := limiter.Allow(ctx.Request.Context(), name+":"+subject, limit, window)
		if err != nil {
			log.Printf("rate limiter unavailable: %v", err)
			ctx.Next()
			return
		}
		if !allowed {
			ctx.Header("Retry-After", strconv.Itoa(int(retryAfter.Seconds())+1))
			response.Error(ctx, http.StatusTooManyRequests, "RATE_LIMITED", "Demasiados intentos, espera un momento")
			ctx.Abort()
			return
		}
		ctx.Next()
	}
}
