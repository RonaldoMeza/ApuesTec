package roominvites

import "time"

type RoomInvite struct {
	ID        string
	RoomID    string
	CreatedBy string
	ExpiresAt time.Time
	UsedCount int
	RevokedAt *time.Time
	CreatedAt time.Time
}

var AllowedDurations = []int{1, 3, 5, 10, 15, 20}

const DefaultDuration = 5

type ServiceError struct {
	Status  int
	Code    string
	Message string
}

func (e *ServiceError) Error() string {
	return e.Message
}
