package scoring

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// scoringLockKey serializa los recalculos entre peticiones y replicas.
const scoringLockKey = 727002

type Store interface {
	UsersByMatch(ctx context.Context, matchID string) ([]string, error)
	AllUsers(ctx context.Context) ([]string, error)
	FinishedHistory(ctx context.Context, userID string) ([]FinishedPrediction, error)
	ReplaceScores(ctx context.Context, userID string, results []Scored, summary Summary) error
}

type Repository interface {
	InTransaction(ctx context.Context, fn func(Store) error) error
}

type repository struct {
	db *pgxpool.Pool
}

func NewRepository(db *pgxpool.Pool) Repository {
	return &repository{db: db}
}

func (r *repository) InTransaction(ctx context.Context, fn func(Store) error) error {
	return pgx.BeginFunc(ctx, r.db, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock($1)`, scoringLockKey); err != nil {
			return fmt.Errorf("lock scoring: %w", err)
		}
		return fn(&store{tx: tx})
	})
}

type store struct {
	tx pgx.Tx
}

func (s *store) ids(ctx context.Context, query string, args ...any) ([]string, error) {
	rows, err := s.tx.Query(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("list users: %w", err)
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

func (s *store) UsersByMatch(ctx context.Context, matchID string) ([]string, error) {
	return s.ids(ctx, `SELECT user_id::text FROM predictions WHERE match_id = $1`, matchID)
}

func (s *store) AllUsers(ctx context.Context) ([]string, error) {
	return s.ids(ctx, `SELECT id::text FROM users`)
}

func (s *store) FinishedHistory(ctx context.Context, userID string) ([]FinishedPrediction, error) {
	rows, err := s.tx.Query(ctx, `
		SELECT p.id::text, p.match_id::text, p.predicted_home_score, p.predicted_away_score,
		       m.home_score, m.away_score, m.starts_at, p.created_at
		FROM predictions p
		JOIN matches m ON m.id = p.match_id
		WHERE p.user_id = $1 AND m.status = 'FINISHED'
		  AND m.home_score IS NOT NULL AND m.away_score IS NOT NULL
		ORDER BY m.starts_at, m.id`, userID)
	if err != nil {
		return nil, fmt.Errorf("finished history: %w", err)
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[FinishedPrediction])
}

func (s *store) ReplaceScores(ctx context.Context, userID string, results []Scored, summary Summary) error {
	batch := &pgx.Batch{}

	batch.Queue(`DELETE FROM score_events WHERE user_id = $1`, userID)
	batch.Queue(`
		UPDATE predictions SET is_exact_score = FALSE, is_winner_correct = FALSE,
		       is_goal_difference_correct = FALSE, base_points = 0, early_bonus_points = 0,
		       streak_bonus_points = 0, total_points = 0, locked_at = NULL
		WHERE user_id = $1`, userID)

	for _, r := range results {
		batch.Queue(`
			UPDATE predictions SET is_exact_score = $1, is_winner_correct = $2,
			       is_goal_difference_correct = $3, base_points = $4, early_bonus_points = $5,
			       streak_bonus_points = $6, total_points = $7, locked_at = $8
			WHERE id = $9`,
			r.IsExactScore, r.IsWinnerCorrect, r.IsGoalDifferenceCorrect,
			r.BasePoints, r.EarlyBonus, r.StreakBonus, r.TotalPoints, r.StartsAt, r.PredictionID)

		for _, e := range r.Events {
			batch.Queue(`
				INSERT INTO score_events (user_id, match_id, prediction_id, event_type, points, description, created_at)
				VALUES ($1, $2, $3, $4, $5, $6, $7)`,
				userID, r.MatchID, r.PredictionID, e.Type, e.Points, e.Description, r.StartsAt)
		}
	}

	batch.Queue(`
		INSERT INTO user_scores (user_id, total_points, predictions_count, exact_scores_count,
		       winner_correct_count, goal_difference_correct_count, streak_count, last_scored_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
		ON CONFLICT (user_id) DO UPDATE SET
			total_points = EXCLUDED.total_points,
			predictions_count = EXCLUDED.predictions_count,
			exact_scores_count = EXCLUDED.exact_scores_count,
			winner_correct_count = EXCLUDED.winner_correct_count,
			goal_difference_correct_count = EXCLUDED.goal_difference_correct_count,
			streak_count = EXCLUDED.streak_count,
			last_scored_at = EXCLUDED.last_scored_at,
			updated_at = NOW()`,
		userID, summary.TotalPoints, summary.Predictions, summary.ExactScores,
		summary.WinnerCorrect, summary.DiffCorrect, summary.CurrentStreak)

	return s.tx.SendBatch(ctx, batch).Close()
}
