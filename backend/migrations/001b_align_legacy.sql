-- Alinea bases creadas con el antiguo database/001_init_schema.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = current_schema() AND table_name = 'teams' AND column_name = 'country_code') THEN
        ALTER TABLE teams ADD COLUMN IF NOT EXISTS code VARCHAR(10);
        ALTER TABLE teams ADD COLUMN IF NOT EXISTS country VARCHAR(100);
        ALTER TABLE teams ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
        UPDATE teams SET code = country_code WHERE code IS NULL;
        UPDATE teams SET country = name WHERE country IS NULL;
        ALTER TABLE teams ALTER COLUMN code SET NOT NULL;
        ALTER TABLE teams ADD CONSTRAINT teams_code_unique UNIQUE (code);
        ALTER TABLE teams DROP COLUMN country_code;
    END IF;

    IF EXISTS (SELECT 1 FROM information_schema.columns
               WHERE table_schema = current_schema() AND table_name = 'matches' AND column_name = 'match_date') THEN
        ALTER TABLE matches ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ;
        ALTER TABLE matches ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ;
        UPDATE matches SET starts_at = match_date WHERE starts_at IS NULL;
        ALTER TABLE matches ALTER COLUMN starts_at SET NOT NULL;
        ALTER TABLE matches DROP COLUMN match_date;
    END IF;
END $$;
