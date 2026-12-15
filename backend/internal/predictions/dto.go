package predictions

import (
	"errors"
	"time"
)

var (
	ErrPredictionNotFound = errors.New("prediction not found")
	ErrPredictionExists   = errors.New("prediction already exists")
	ErrMatchNotEditable   = errors.New("match is not editable for predictions")
	ErrMatchLocked        = errors.New("match is locked")
	ErrMatchFinished      = errors.New("match is already finished")
	ErrMatchCancelled     = errors.New("match is cancelled")
	ErrTooCloseToStart    = errors.New("too close to match start time")
	ErrPredictionLocked   = errors.New("prediction is locked and cannot be edited")
	ErrNegativeScore      = errors.New("scores cannot be negative")
)

// Punteros para distinguir "0 goles" de "campo ausente".
type CreatePredictionRequest struct {
	HomeScorePredicted *int `json:"homeScorePredicted" binding:"required,gte=0,lte=30"`
	AwayScorePredicted *int `json:"awayScorePredicted" binding:"required,gte=0,lte=30"`
}

type PredictionResponse struct {
	ID                      string `json:"id"`
	MatchID                 string `json:"matchId"`
	HomeScorePredicted      int    `json:"homeScorePredicted"`
	AwayScorePredicted      int    `json:"awayScorePredicted"`
	Points                  int    `json:"points"`
	IsLocked                bool   `json:"isLocked"`
	CanEdit                 bool   `json:"canEdit"`
	IsExactScore            bool   `json:"isExactScore"`
	IsWinnerCorrect         bool   `json:"isWinnerCorrect"`
	IsGoalDifferenceCorrect bool   `json:"isGoalDifferenceCorrect"`
	BasePoints              int    `json:"basePoints"`
	EarlyBonusPoints        int    `json:"earlyBonusPoints"`
	StreakBonusPoints       int    `json:"streakBonusPoints"`
	CreatedAt               string `json:"createdAt"`
	UpdatedAt               string `json:"updatedAt"`
}

func toPredictionResponse(p *Prediction, canEdit bool) PredictionResponse {
	return PredictionResponse{
		ID:                      p.ID,
		MatchID:                 p.MatchID,
		HomeScorePredicted:      p.PredictedHomeScore,
		AwayScorePredicted:      p.PredictedAwayScore,
		Points:                  p.TotalPoints,
		IsLocked:                p.IsLocked(),
		CanEdit:                 canEdit,
		IsExactScore:            p.IsExactScore,
		IsWinnerCorrect:         p.IsWinnerCorrect,
		IsGoalDifferenceCorrect: p.IsGoalDifferenceCorrect,
		BasePoints:              p.BasePoints,
		EarlyBonusPoints:        p.EarlyBonusPoints,
		StreakBonusPoints:       p.StreakBonusPoints,
		CreatedAt:               p.CreatedAt.UTC().Format(time.RFC3339),
		UpdatedAt:               p.UpdatedAt.UTC().Format(time.RFC3339),
	}
}
