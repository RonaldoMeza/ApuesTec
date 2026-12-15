package auth

import (
	"errors"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"

	"github.com/RonaldoMeza/ApuesTec/backend/internal/response"
)

const (
	refreshCookieName = "apuestec_refresh"
)

// CookieSettings describe como se emite la cookie del refresh token.
type CookieSettings struct {
	Path     string
	Secure   bool
	SameSite http.SameSite
	MaxAge   time.Duration
}

type Handler struct {
	service Service
	cookie  CookieSettings
}

func NewHandler(service Service, cookie CookieSettings) *Handler {
	return &Handler{service: service, cookie: cookie}
}

func (h *Handler) setRefreshCookie(c *gin.Context, value string, maxAge int) {
	http.SetCookie(c.Writer, &http.Cookie{
		Name:     refreshCookieName,
		Value:    value,
		Path:     h.cookie.Path,
		MaxAge:   maxAge,
		HttpOnly: true,
		Secure:   h.cookie.Secure,
		SameSite: h.cookie.SameSite,
	})
}

func (h *Handler) startSession(c *gin.Context, resp *AuthResponse, message string) {
	h.setRefreshCookie(c, resp.RefreshToken, int(h.cookie.MaxAge.Seconds()))
	response.OK(c, resp, message)
}

func (h *Handler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.ValidationError(c, err)
		return
	}

	resp, err := h.service.Register(c.Request.Context(), req, c.GetHeader("User-Agent"), c.ClientIP())
	if err != nil {
		handleServiceError(c, err)
		return
	}

	h.startSession(c, resp, "registration successful")
}

func (h *Handler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.ValidationError(c, err)
		return
	}

	resp, err := h.service.Login(c.Request.Context(), req, c.GetHeader("User-Agent"), c.ClientIP())
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			response.Error(c, http.StatusUnauthorized, "INVALID_CREDENTIALS", "invalid email or password")
			return
		}
		handleServiceError(c, err)
		return
	}

	h.startSession(c, resp, "login successful")
}

func (h *Handler) Refresh(c *gin.Context) {
	token, err := c.Cookie(refreshCookieName)
	if err != nil || token == "" {
		response.Error(c, http.StatusUnauthorized, "NO_SESSION", "no active session")
		return
	}

	resp, err := h.service.Refresh(c.Request.Context(), token, c.GetHeader("User-Agent"), c.ClientIP())
	if err != nil {
		h.setRefreshCookie(c, "", -1)
		handleServiceError(c, err)
		return
	}

	h.startSession(c, resp, "token refreshed")
}

func (h *Handler) Logout(c *gin.Context) {
	if token, err := c.Cookie(refreshCookieName); err == nil && token != "" {
		if err := h.service.Logout(c.Request.Context(), token); err != nil {
			handleServiceError(c, err)
			return
		}
	}

	h.setRefreshCookie(c, "", -1)
	response.OK(c, nil, "logout successful")
}

func (h *Handler) Me(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "not authenticated")
		return
	}

	resp, err := h.service.Me(c.Request.Context(), userID.(string))
	if err != nil {
		handleServiceError(c, err)
		return
	}

	response.OK(c, resp, "user info retrieved")
}

func (h *Handler) GoogleAuth(c *gin.Context) {
	var req GoogleAuthRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.ValidationError(c, err)
		return
	}

	resp, err := h.service.GoogleAuth(c.Request.Context(), req, c.GetHeader("User-Agent"), c.ClientIP())
	if err != nil {
		handleServiceError(c, err)
		return
	}

	h.startSession(c, resp, "google authentication successful")
}

func (h *Handler) ChangePassword(c *gin.Context) {
	var req ChangePasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.ValidationError(c, err)
		return
	}

	userID, exists := c.Get("userID")
	if !exists {
		response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "not authenticated")
		return
	}

	if err := h.service.ChangePassword(c.Request.Context(), userID.(string), req.CurrentPassword, req.NewPassword); err != nil {
		handleServiceError(c, err)
		return
	}

	h.setRefreshCookie(c, "", -1)
	response.OK(c, nil, "password changed successfully")
}

func handleServiceError(c *gin.Context, err error) {
	var svcErr *ServiceError
	if errors.As(err, &svcErr) {
		response.Error(c, svcErr.Status, svcErr.Code, svcErr.Message)
		return
	}
	response.Error(c, http.StatusInternalServerError, "INTERNAL_ERROR", "an unexpected error occurred")
}
