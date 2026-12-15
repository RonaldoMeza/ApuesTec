-- Invitaciones: solo se guarda el hash del codigo y admiten varios usos.
-- Las invitaciones previas duran como maximo 20 minutos, se pueden descartar.
DELETE FROM room_invites;
ALTER TABLE room_invites DROP COLUMN IF EXISTS code;
ALTER TABLE room_invites DROP COLUMN IF EXISTS qr_payload;
ALTER TABLE room_invites DROP COLUMN IF EXISTS used_at;
ALTER TABLE room_invites ADD COLUMN IF NOT EXISTS code_hash CHAR(64) NOT NULL UNIQUE;
ALTER TABLE room_invites ADD COLUMN IF NOT EXISTS used_count INTEGER NOT NULL DEFAULT 0;
