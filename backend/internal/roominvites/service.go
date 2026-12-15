package roominvites

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/RonaldoMeza/ApuesTec/backend/internal/rooms"
)

type RoomRepository interface {
	FindByID(ctx context.Context, id string) (*rooms.Room, error)
}

type MemberRepository interface {
	GetMemberRole(ctx context.Context, roomID, userID string) (string, error)
	AddMember(ctx context.Context, roomID, userID, role string) error
}

type Service interface {
	CreateInvite(ctx context.Context, roomID, userID string, durationMinutes int) (*InviteResponse, error)
	PreviewInvite(ctx context.Context, code string) (*InvitePreviewResponse, error)
	JoinRoom(ctx context.Context, code, userID string) (*JoinResponse, error)
}

type service struct {
	repo        Repository
	roomRepo    RoomRepository
	memberRepo  MemberRepository
	frontendURL string
}

func NewService(repo Repository, roomRepo RoomRepository, memberRepo MemberRepository, frontendURL string) Service {
	return &service{
		repo:        repo,
		roomRepo:    roomRepo,
		memberRepo:  memberRepo,
		frontendURL: strings.TrimRight(frontendURL, "/"),
	}
}

func validateDuration(minutes int) error {
	for _, d := range AllowedDurations {
		if d == minutes {
			return nil
		}
	}
	return &ServiceError{
		Status:  http.StatusBadRequest,
		Code:    "INVALID_DURATION",
		Message: fmt.Sprintf("duration must be one of %v", AllowedDurations),
	}
}

func (s *service) CreateInvite(ctx context.Context, roomID, userID string, durationMinutes int) (*InviteResponse, error) {
	if err := validateDuration(durationMinutes); err != nil {
		return nil, err
	}

	role, err := s.memberRepo.GetMemberRole(ctx, roomID, userID)
	if err != nil || role == "" {
		return nil, &ServiceError{
			Status:  http.StatusForbidden,
			Code:    "NOT_MEMBER",
			Message: "you are not a member of this room",
		}
	}

	if role != "OWNER" && role != "MODERATOR" {
		return nil, &ServiceError{
			Status:  http.StatusForbidden,
			Code:    "INSUFFICIENT_PERMISSIONS",
			Message: "only owners and moderators can create invites",
		}
	}

	room, err := s.roomRepo.FindByID(ctx, roomID)
	if err != nil {
		return nil, &ServiceError{
			Status:  http.StatusNotFound,
			Code:    "ROOM_NOT_FOUND",
			Message: "room not found",
		}
	}

	if room.Status != "ACTIVE" {
		return nil, &ServiceError{
			Status:  http.StatusBadRequest,
			Code:    "ROOM_NOT_ACTIVE",
			Message: "room is not active",
		}
	}

	code, err := generateCode()
	if err != nil {
		return nil, err
	}

	expiresAt := time.Now().Add(time.Duration(durationMinutes) * time.Minute)
	invite, err := s.repo.Replace(ctx, roomID, hashCode(code), userID, expiresAt)
	if err != nil {
		return nil, err
	}

	return &InviteResponse{
		ID:        invite.ID,
		RoomID:    invite.RoomID,
		Code:      code,
		JoinURL:   s.frontendURL + "/join/" + code,
		ExpiresAt: invite.ExpiresAt.UTC().Format(time.RFC3339),
	}, nil
}

// usableInvite devuelve la invitacion y su sala solo si aun se puede usar.
func (s *service) usableInvite(ctx context.Context, code string) (*RoomInvite, *rooms.Room, error) {
	invite, err := s.repo.FindByCodeHash(ctx, hashCode(code))
	if err != nil {
		return nil, nil, &ServiceError{Status: http.StatusNotFound, Code: "INVITE_NOT_FOUND", Message: "invite not found"}
	}
	if invite.RevokedAt != nil {
		return nil, nil, &ServiceError{Status: http.StatusGone, Code: "INVITE_REVOKED", Message: "this invite has been revoked"}
	}
	if time.Now().After(invite.ExpiresAt) {
		return nil, nil, &ServiceError{Status: http.StatusGone, Code: "INVITE_EXPIRED", Message: "this invite has expired"}
	}

	room, err := s.roomRepo.FindByID(ctx, invite.RoomID)
	if err != nil {
		return nil, nil, &ServiceError{Status: http.StatusNotFound, Code: "ROOM_NOT_FOUND", Message: "room not found"}
	}
	if room.Status != rooms.RoomStatusActive {
		return nil, nil, &ServiceError{Status: http.StatusBadRequest, Code: "ROOM_NOT_ACTIVE", Message: "room is not active"}
	}
	return invite, room, nil
}

func (s *service) PreviewInvite(ctx context.Context, code string) (*InvitePreviewResponse, error) {
	invite, room, err := s.usableInvite(ctx, code)
	if err != nil {
		return nil, err
	}

	desc := ""
	if room.Description != nil {
		desc = *room.Description
	}

	return &InvitePreviewResponse{
		RoomName:        room.Name,
		RoomDescription: desc,
		ExpiresAt:       invite.ExpiresAt.UTC().Format(time.RFC3339),
	}, nil
}

func (s *service) JoinRoom(ctx context.Context, code, userID string) (*JoinResponse, error) {
	invite, room, err := s.usableInvite(ctx, code)
	if err != nil {
		return nil, err
	}

	existingRole, err := s.memberRepo.GetMemberRole(ctx, invite.RoomID, userID)
	if err != nil {
		return nil, fmt.Errorf("get member role: %w", err)
	}
	if existingRole != "" {
		return nil, &ServiceError{Status: http.StatusConflict, Code: "ALREADY_MEMBER", Message: "you are already a member of this room"}
	}

	if err := s.memberRepo.AddMember(ctx, invite.RoomID, userID, rooms.RoomRoleMember); err != nil {
		return nil, fmt.Errorf("add member: %w", err)
	}
	if err := s.repo.RegisterUse(ctx, invite.ID); err != nil {
		return nil, err
	}

	return &JoinResponse{RoomID: room.ID, RoomName: room.Name, Role: rooms.RoomRoleMember}, nil
}
