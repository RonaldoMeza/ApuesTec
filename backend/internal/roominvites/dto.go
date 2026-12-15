package roominvites

type CreateInviteRequest struct {
	DurationMinutes int `json:"durationMinutes" binding:"required"`
}

// InviteResponse es la unica respuesta que contiene el codigo en claro.
type InviteResponse struct {
	ID        string `json:"id"`
	RoomID    string `json:"roomId"`
	Code      string `json:"code"`
	JoinURL   string `json:"joinUrl"`
	ExpiresAt string `json:"expiresAt"`
}

type InvitePreviewResponse struct {
	RoomName        string `json:"roomName"`
	RoomDescription string `json:"roomDescription"`
	ExpiresAt       string `json:"expiresAt"`
	IsExpired       bool   `json:"isExpired"`
}

type JoinResponse struct {
	RoomID   string `json:"roomId"`
	RoomName string `json:"roomName"`
	Role     string `json:"role"`
}
