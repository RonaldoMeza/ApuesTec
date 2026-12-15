package matches

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"time"
)

type TeamRepository interface {
	FindByID(ctx context.Context, id string) (*TeamInfo, error)
}

// ScoringFunc recalcula las puntuaciones afectadas por un partido.
type ScoringFunc func(ctx context.Context, matchID string) error

type Service interface {
	Create(ctx context.Context, req CreateMatchRequest) (*MatchResponse, error)
	List(ctx context.Context) ([]MatchResponse, error)
	ListUpcoming(ctx context.Context) ([]MatchResponse, error)
	ListFinished(ctx context.Context) ([]MatchResponse, error)
	GetByID(ctx context.Context, id string) (*MatchResponse, error)
	Update(ctx context.Context, id string, req UpdateMatchRequest) (*MatchResponse, error)
	UpdateStatus(ctx context.Context, id string, req UpdateStatusRequest) (*MatchResponse, error)
	UpdateResult(ctx context.Context, id string, req UpdateResultRequest) (*MatchResponse, error)
	RecalculateScore(ctx context.Context, id string) (*MatchResponse, error)
}

type service struct {
	repo      Repository
	teamRepo  TeamRepository
	scoringFn ScoringFunc
}

func NewService(repo Repository, teamRepo TeamRepository) Service {
	return &service{repo: repo, teamRepo: teamRepo}
}

func NewServiceWithScoring(repo Repository, teamRepo TeamRepository, scoringFn ScoringFunc) Service {
	return &service{repo: repo, teamRepo: teamRepo, scoringFn: scoringFn}
}

func (s *service) enrichMatch(ctx context.Context, m *Match) *MatchResponse {
	resp := &MatchResponse{
		ID:         m.ID,
		HomeTeamID: m.HomeTeamID,
		AwayTeamID: m.AwayTeamID,
		StartsAt:   formatTime(m.StartsAt),
		Status:     m.Status,
		HomeScore:  m.HomeScore,
		AwayScore:  m.AwayScore,
		LockedAt:   toTimePtr(m.LockedAt),
		CreatedAt:  formatTime(m.CreatedAt),
		UpdatedAt:  formatTime(m.UpdatedAt),
	}

	if homeTeam, err := s.teamRepo.FindByID(ctx, m.HomeTeamID); err == nil {
		resp.HomeTeam = homeTeam
	}
	if awayTeam, err := s.teamRepo.FindByID(ctx, m.AwayTeamID); err == nil {
		resp.AwayTeam = awayTeam
	}

	return resp
}

func (s *service) Create(ctx context.Context, req CreateMatchRequest) (*MatchResponse, error) {
	if req.HomeTeamID == req.AwayTeamID {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "SAME_TEAM", Message: ErrSameTeam.Error()}
	}

	startsAt, err := time.Parse(time.RFC3339, req.StartsAt)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "INVALID_DATE", Message: "invalid date format, use ISO 8601"}
	}

	match, err := s.repo.Create(ctx, req.HomeTeamID, req.AwayTeamID, startsAt)
	if err != nil {
		return nil, fmt.Errorf("create match: %w", err)
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) List(ctx context.Context) ([]MatchResponse, error) {
	matches, err := s.repo.FindAll(ctx)
	if err != nil {
		return nil, fmt.Errorf("list matches: %w", err)
	}

	resp := make([]MatchResponse, len(matches))
	for i, m := range matches {
		enriched := s.enrichMatch(ctx, &m)
		resp[i] = *enriched
	}
	return resp, nil
}

func (s *service) ListUpcoming(ctx context.Context) ([]MatchResponse, error) {
	matches, err := s.repo.FindUpcoming(ctx)
	if err != nil {
		return nil, fmt.Errorf("list upcoming matches: %w", err)
	}

	resp := make([]MatchResponse, len(matches))
	for i, m := range matches {
		enriched := s.enrichMatch(ctx, &m)
		resp[i] = *enriched
	}
	return resp, nil
}

func (s *service) ListFinished(ctx context.Context) ([]MatchResponse, error) {
	matches, err := s.repo.FindFinished(ctx)
	if err != nil {
		return nil, fmt.Errorf("list finished matches: %w", err)
	}

	resp := make([]MatchResponse, len(matches))
	for i, m := range matches {
		enriched := s.enrichMatch(ctx, &m)
		resp[i] = *enriched
	}
	return resp, nil
}

func (s *service) GetByID(ctx context.Context, id string) (*MatchResponse, error) {
	match, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) Update(ctx context.Context, id string, req UpdateMatchRequest) (*MatchResponse, error) {
	if req.HomeTeamID == req.AwayTeamID {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "SAME_TEAM", Message: ErrSameTeam.Error()}
	}

	startsAt, err := time.Parse(time.RFC3339, req.StartsAt)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "INVALID_DATE", Message: "invalid date format, use ISO 8601"}
	}

	current, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}
	if current.Status == StatusFinished {
		return nil, &ServiceError{Status: http.StatusConflict, Code: "MATCH_FINISHED", Message: ErrMatchFinished.Error()}
	}

	match, err := s.repo.Update(ctx, id, req.HomeTeamID, req.AwayTeamID, startsAt)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) UpdateStatus(ctx context.Context, id string, req UpdateStatusRequest) (*MatchResponse, error) {
	validStatuses := map[string]bool{
		StatusScheduled: true,
		StatusLocked:    true,
		StatusFinished:  true,
		StatusCancelled: true,
	}

	if !validStatuses[req.Status] {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "INVALID_STATUS", Message: ErrInvalidStatus.Error()}
	}

	if req.Status == StatusFinished {
		current, err := s.repo.FindByID(ctx, id)
		if err != nil {
			return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
		}
		if current.HomeScore == nil || current.AwayScore == nil {
			return nil, &ServiceError{Status: http.StatusBadRequest, Code: "SCORE_NOT_SET", Message: ErrScoreNotSet.Error()}
		}
	}

	match, err := s.repo.UpdateStatus(ctx, id, req.Status)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}

	// Cancelar o reabrir un partido retira los puntos que habia otorgado.
	if err := s.recalculate(ctx, id); err != nil {
		return nil, err
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) UpdateResult(ctx context.Context, id string, req UpdateResultRequest) (*MatchResponse, error) {
	current, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}
	if current.Status == StatusCancelled {
		return nil, &ServiceError{Status: http.StatusConflict, Code: "MATCH_CANCELLED", Message: "match is cancelled"}
	}

	match, err := s.repo.UpdateResult(ctx, id, *req.HomeScore, *req.AwayScore)
	if err != nil {
		return nil, fmt.Errorf("update result: %w", err)
	}

	if err := s.recalculate(ctx, id); err != nil {
		return nil, err
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) RecalculateScore(ctx context.Context, id string) (*MatchResponse, error) {
	match, err := s.repo.FindByID(ctx, id)
	if err != nil {
		return nil, &ServiceError{Status: http.StatusNotFound, Code: "MATCH_NOT_FOUND", Message: ErrMatchNotFound.Error()}
	}

	if match.Status != StatusFinished {
		return nil, &ServiceError{Status: http.StatusBadRequest, Code: "MATCH_NOT_FINISHED", Message: ErrMatchNotFinished.Error()}
	}

	if err := s.recalculate(ctx, id); err != nil {
		return nil, err
	}

	return s.enrichMatch(ctx, match), nil
}

func (s *service) recalculate(ctx context.Context, matchID string) error {
	if s.scoringFn == nil {
		return nil
	}
	if err := s.scoringFn(ctx, matchID); err != nil {
		log.Printf("score calculation failed for match %s: %v", matchID, err)
		return &ServiceError{Status: http.StatusInternalServerError, Code: "SCORE_CALCULATION_ERROR", Message: "score calculation failed, use recalculate to retry"}
	}
	return nil
}

type ServiceError struct {
	Status  int
	Code    string
	Message string
}

func (e *ServiceError) Error() string {
	return e.Message
}
