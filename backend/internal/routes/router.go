package routes

import (
	"context"
	"log"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"

	"github.com/RonaldoMeza/ApuesTec/backend/internal/audit"
	appauth "github.com/RonaldoMeza/ApuesTec/backend/internal/auth"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/config"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/database"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/leaderboard"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/matches"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/middleware"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/predictions"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/ratelimit"
	appredis "github.com/RonaldoMeza/ApuesTec/backend/internal/redis"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/response"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/roles"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/roominvites"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/roommembers"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/rooms"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/scoring"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/teams"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/users"
	"github.com/RonaldoMeza/ApuesTec/backend/internal/userstats"
)

func NewRouter(cfg *config.Config, db *pgxpool.Pool, redisClient *redis.Client) *gin.Engine {
	router := gin.New()
	if err := router.SetTrustedProxies(cfg.TrustedProxies); err != nil {
		log.Fatalf("invalid TRUSTED_PROXIES: %v", err)
	}
	router.Use(
		middleware.RequestID(),
		middleware.Logger(),
		middleware.Recovery(),
		middleware.CORS(cfg.CORSAllowedOrigins),
		middleware.SecurityHeaders(),
	)

	userRepo := users.NewRepository(db)
	authRepo := appauth.NewRepository(db)
	roleRepo := roles.NewRepository(db)
	auditRepo := audit.NewRepository(db)

	teamRepo := teams.NewRepository(db)
	teamSvc := teams.NewService(teamRepo)
	teamHandler := teams.NewHandler(teamSvc)

	teamInfoRepo := matches.NewTeamInfoRepository(db)
	matchRepo := matches.NewRepository(db)
	scoringRepo := scoring.NewRepository(db)
	scoringSvc := scoring.NewService(scoringRepo)
	scoringHandler := scoring.NewHandler(scoringSvc)

	matchSvc := matches.NewServiceWithScoring(matchRepo, teamInfoRepo, scoringSvc.RecalculateForMatch)
	matchHandler := matches.NewHandler(matchSvc)

	predictionRepo := predictions.NewRepository(db)
	predictionSvc := predictions.NewService(predictionRepo, matchRepo, auditRepo)
	predictionHandler := predictions.NewHandler(predictionSvc)

	authSvc := appauth.NewService(userRepo, authRepo, roleRepo, auditRepo, cfg)
	authHandler := appauth.NewHandler(authSvc, appauth.CookieSettings{
		Path:     cfg.APIPrefix + "/auth",
		Secure:   cfg.CookieSecure,
		SameSite: sameSite(cfg.CookieSameSite),
		MaxAge:   cfg.JWTRefreshTTL,
	})
	limiter := ratelimit.NewRedis(redisClient)
	limit := func(name string, max int, window time.Duration) gin.HandlerFunc {
		return middleware.RateLimit(limiter, name, max, window)
	}

	leaderboardRepo := leaderboard.NewRepository(db)
	leaderboardSvc := leaderboard.NewService(leaderboardRepo)
	leaderboardHandler := leaderboard.NewHandler(leaderboardSvc)

	userStatsRepo := userstats.NewRepository(db)
	userStatsSvc := userstats.NewService(userStatsRepo, leaderboardRepo)
	userStatsHandler := userstats.NewHandler(userStatsSvc)

	roomRepo := rooms.NewRepository(db)
	roomSvc := rooms.NewService(roomRepo, roomRepo)
	roomHandler := rooms.NewHandler(roomSvc)

	roomMemberRepo := roommembers.NewRepository(db)
	roomMemberSvc := roommembers.NewService(roomMemberRepo)
	roomMemberHandler := roommembers.NewHandler(roomMemberSvc)

	roomInviteRepo := roominvites.NewRepository(db)
	roomInviteSvc := roominvites.NewService(roomInviteRepo, roomRepo, roomRepo, cfg.FrontendURL)
	roomInviteHandler := roominvites.NewHandler(roomInviteSvc)

	api := router.Group(cfg.APIPrefix)
	{
		api.GET("/health", health(cfg))
		api.GET("/health/dependencies", dependenciesHealth(db, redisClient))

		auth := api.Group("/auth")
		{
			auth.POST("/register", limit("register", 40, 10*time.Minute), authHandler.Register)
			auth.POST("/login", limit("login", 20, time.Minute), authHandler.Login)
			auth.POST("/refresh", authHandler.Refresh)
			auth.POST("/logout", authHandler.Logout)
			auth.POST("/google", limit("google", 30, time.Minute), authHandler.GoogleAuth)

			auth.GET("/me", appauth.AuthMiddleware(cfg.JWTAccessSecret), authHandler.Me)
			auth.POST("/change-password", appauth.AuthMiddleware(cfg.JWTAccessSecret), authHandler.ChangePassword)
		}

		adminAuth := appauth.AuthMiddleware(cfg.JWTAccessSecret)
		adminRole := appauth.RequireRole("ADMIN", "SUPER_ADMIN")

		api.GET("/teams", teamHandler.List)
		api.GET("/teams/:id", teamHandler.GetByID)

		api.GET("/leaderboard/global", leaderboardHandler.GetGlobalLeaderboard)

		api.GET("/matches/upcoming", matchHandler.ListUpcoming)
		api.GET("/matches/finished", matchHandler.ListFinished)
		api.GET("/matches", matchHandler.List)
		api.GET("/matches/:id", matchHandler.GetByID)

		userAuth := appauth.AuthMiddleware(cfg.JWTAccessSecret)
		api.GET("/predictions/me", userAuth, predictionHandler.ListMyPredictions)
		api.GET("/matches/:id/prediction", userAuth, predictionHandler.GetMyPrediction)
		api.POST("/matches/:id/prediction", userAuth, predictionHandler.UpsertPrediction)
		api.DELETE("/matches/:id/prediction", userAuth, predictionHandler.DeletePrediction)

		api.GET("/users/me/stats", userAuth, userStatsHandler.GetMyStats)
		api.GET("/users/me/score-events", userAuth, userStatsHandler.ListMyScoreEvents)

		api.GET("/rooms", userAuth, roomHandler.ListMyRooms)
		api.POST("/rooms", userAuth, roomHandler.Create)
		api.GET("/rooms/public", userAuth, roomHandler.SearchPublic)
		api.GET("/rooms/:id", userAuth, roomHandler.GetByID)
		api.PUT("/rooms/:id", userAuth, roomHandler.Update)
		api.PATCH("/rooms/:id/close", userAuth, roomHandler.Close)
		api.POST("/rooms/:id/join", userAuth, limit("room_join", 10, time.Minute), roomHandler.JoinPublic)
		api.GET("/rooms/:id/members", userAuth, roomMemberHandler.ListMembers)
		api.PATCH("/rooms/:id/members/:userId/role", userAuth, roomMemberHandler.ChangeRole)
		api.DELETE("/rooms/:id/members/:userId", userAuth, roomMemberHandler.RemoveMember)
		api.POST("/rooms/:id/leave", userAuth, roomMemberHandler.Leave)
		api.POST("/rooms/:id/invites", userAuth, limit("invite_create", 1, 10*time.Second), roomInviteHandler.CreateInvite)
		api.GET("/rooms/:id/leaderboard", userAuth, roomHandler.GetLeaderboard)
		api.GET("/invites/:code", limit("invite_preview", 60, time.Minute), roomInviteHandler.PreviewInvite)
		api.POST("/invites/:code/join", userAuth, limit("invite_join", 10, time.Minute), roomInviteHandler.JoinRoom)

		admin := api.Group("/admin", adminAuth, adminRole)
		{
			admin.POST("/teams", teamHandler.Create)
			admin.PUT("/teams/:id", teamHandler.Update)
			admin.DELETE("/teams/:id", teamHandler.Delete)

			admin.POST("/matches", matchHandler.Create)
			admin.PUT("/matches/:id", matchHandler.Update)
			admin.PATCH("/matches/:id/status", matchHandler.UpdateStatus)
			admin.PATCH("/matches/:id/result", matchHandler.UpdateResult)
			admin.POST("/matches/:id/recalculate-score", matchHandler.RecalculateScore)
			admin.POST("/rebuild-scores", scoringHandler.RebuildAllScores)
		}
	}

	return router
}

func sameSite(value string) http.SameSite {
	switch strings.ToLower(value) {
	case "strict":
		return http.SameSiteStrictMode
	case "none":
		return http.SameSiteNoneMode
	default:
		return http.SameSiteLaxMode
	}
}

func health(cfg *config.Config) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		ctx.JSON(http.StatusOK, gin.H{
			"service": cfg.AppName,
			"status":  "ok",
		})
	}
}

func dependenciesHealth(db *pgxpool.Pool, redisClient *redis.Client) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		checkCtx, cancel := context.WithTimeout(ctx.Request.Context(), 3*time.Second)
		defer cancel()

		status := map[string]string{
			"postgres": "ok",
			"redis":    "ok",
		}

		if err := database.Ping(checkCtx, db); err != nil {
			status["postgres"] = "unavailable"
		}

		if err := appredis.Ping(checkCtx, redisClient); err != nil {
			status["redis"] = "unavailable"
		}

		if status["postgres"] != "ok" || status["redis"] != "ok" {
			response.Error(ctx, http.StatusServiceUnavailable, "DEPENDENCY_UNAVAILABLE", "One or more dependencies are unavailable")
			return
		}

		response.OK(ctx, status, "dependencies ok")
	}
}
