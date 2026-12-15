package scoring

import (
	"context"
	"fmt"
)

type Service interface {
	// RecalculateForMatch recalcula a todos los usuarios que predijeron ese partido.
	RecalculateForMatch(ctx context.Context, matchID string) error
	RecalculateAll(ctx context.Context) error
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (s *service) RecalculateForMatch(ctx context.Context, matchID string) error {
	return s.repo.InTransaction(ctx, func(store Store) error {
		userIDs, err := store.UsersByMatch(ctx, matchID)
		if err != nil {
			return err
		}
		return recalculate(ctx, store, userIDs)
	})
}

func (s *service) RecalculateAll(ctx context.Context) error {
	return s.repo.InTransaction(ctx, func(store Store) error {
		userIDs, err := store.AllUsers(ctx)
		if err != nil {
			return err
		}
		return recalculate(ctx, store, userIDs)
	})
}

func recalculate(ctx context.Context, store Store, userIDs []string) error {
	for _, userID := range userIDs {
		history, err := store.FinishedHistory(ctx, userID)
		if err != nil {
			return err
		}
		results, summary := Evaluate(history)
		if err := store.ReplaceScores(ctx, userID, results, summary); err != nil {
			return fmt.Errorf("replace scores for %s: %w", userID, err)
		}
	}
	return nil
}
