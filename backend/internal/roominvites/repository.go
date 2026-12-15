package roominvites

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Repository interface {
	// Replace revoca la invitacion activa de la sala y crea la nueva en una transaccion.
	Replace(ctx context.Context, roomID, codeHash, createdBy string, expiresAt time.Time) (*RoomInvite, error)
	FindByCodeHash(ctx context.Context, codeHash string) (*RoomInvite, error)
	RegisterUse(ctx context.Context, id string) error
}

type repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) Repository {
	return &repository{db: db}
}

const inviteColumns = `id, room_id, created_by, expires_at, used_count, revoked_at, created_at`

func scanInvite(row pgx.Row) (*RoomInvite, error) {
	i := &RoomInvite{}
	if err := row.Scan(&i.ID, &i.RoomID, &i.CreatedBy, &i.ExpiresAt, &i.UsedCount, &i.RevokedAt, &i.CreatedAt); err != nil {
		return nil, err
	}
	return i, nil
}

func (r *repository) Replace(ctx context.Context, roomID, codeHash, createdBy string, expiresAt time.Time) (*RoomInvite, error) {
	var invite *RoomInvite
	err := pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		// Bloquear la sala evita dos invitaciones activas por peticiones simultaneas.
		if _, err := tx.Exec(ctx, `SELECT 1 FROM rooms WHERE id = $1 FOR UPDATE`, roomID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE room_invites SET revoked_at = NOW() WHERE room_id = $1 AND revoked_at IS NULL`, roomID); err != nil {
			return err
		}
		created, err := scanInvite(tx.QueryRow(ctx,
			`INSERT INTO room_invites (room_id, code_hash, created_by, expires_at)
			 VALUES ($1, $2, $3, $4) RETURNING `+inviteColumns,
			roomID, codeHash, createdBy, expiresAt))
		invite = created
		return err
	})
	if err != nil {
		return nil, fmt.Errorf("replace room invite: %w", err)
	}
	return invite, nil
}

func (r *repository) FindByCodeHash(ctx context.Context, codeHash string) (*RoomInvite, error) {
	invite, err := scanInvite(r.db.QueryRow(ctx, `SELECT `+inviteColumns+` FROM room_invites WHERE code_hash = $1`, codeHash))
	if err != nil {
		return nil, fmt.Errorf("find invite: %w", err)
	}
	return invite, nil
}

func (r *repository) RegisterUse(ctx context.Context, id string) error {
	if _, err := r.db.Exec(ctx, `UPDATE room_invites SET used_count = used_count + 1 WHERE id = $1`, id); err != nil {
		return fmt.Errorf("register invite use: %w", err)
	}
	return nil
}
