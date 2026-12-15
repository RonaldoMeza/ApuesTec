package scoring

import (
	"fmt"
	"time"
)

const (
	PointsExactScore     = 5
	PointsWinnerCorrect  = 3
	PointsGoalDifference = 2
	PointsEarlyBonus     = 1
	PointsStreakBonus    = 2
	StreakInterval       = 3
	EarlyThreshold       = 24 * time.Hour
)

// FinishedPrediction es una prediccion sobre un partido con resultado oficial.
type FinishedPrediction struct {
	PredictionID  string
	MatchID       string
	PredictedHome int
	PredictedAway int
	RealHome      int
	RealAway      int
	StartsAt      time.Time
	CreatedAt     time.Time
}

type Event struct {
	Type        string
	Points      int
	Description string
}

type Scored struct {
	PredictionID            string
	MatchID                 string
	StartsAt                time.Time
	IsExactScore            bool
	IsWinnerCorrect         bool
	IsGoalDifferenceCorrect bool
	BasePoints              int
	EarlyBonus              int
	StreakBonus             int
	TotalPoints             int
	Events                  []Event
}

type Summary struct {
	TotalPoints   int
	Predictions   int
	ExactScores   int
	WinnerCorrect int
	DiffCorrect   int
	CurrentStreak int
}

// Evaluate puntua el historial completo de un usuario, ordenado por inicio del partido.
// Es una funcion pura: el mismo historial siempre produce el mismo resultado, por eso
// recalcular nunca duplica puntos.
func Evaluate(history []FinishedPrediction) ([]Scored, Summary) {
	results := make([]Scored, 0, len(history))
	summary := Summary{}

	for _, p := range history {
		r := Scored{PredictionID: p.PredictionID, MatchID: p.MatchID, StartsAt: p.StartsAt}
		r.IsExactScore = p.PredictedHome == p.RealHome && p.PredictedAway == p.RealAway
		r.IsWinnerCorrect = sign(p.PredictedHome-p.PredictedAway) == sign(p.RealHome-p.RealAway)
		r.IsGoalDifferenceCorrect = p.PredictedHome-p.PredictedAway == p.RealHome-p.RealAway

		add := func(target *int, kind string, points int, description string) {
			*target += points
			r.Events = append(r.Events, Event{Type: kind, Points: points, Description: description})
		}

		if r.IsExactScore {
			add(&r.BasePoints, EventTypeExactScore, PointsExactScore, fmt.Sprintf("Marcador exacto: %d-%d", p.RealHome, p.RealAway))
			summary.ExactScores++
		}
		if r.IsWinnerCorrect {
			add(&r.BasePoints, EventTypeWinnerCorrect, PointsWinnerCorrect, "Ganador o empate correcto")
			summary.WinnerCorrect++
		}
		if r.IsGoalDifferenceCorrect {
			add(&r.BasePoints, EventTypeGoalDifference, PointsGoalDifference, fmt.Sprintf("Diferencia de goles correcta: %+d", p.RealHome-p.RealAway))
			summary.DiffCorrect++
		}
		// El bonus anticipado premia participar, acierte o no.
		if p.CreatedAt.Before(p.StartsAt.Add(-EarlyThreshold)) {
			add(&r.EarlyBonus, EventTypeEarlyBonus, PointsEarlyBonus, "Prediccion con mas de 24 h de anticipacion")
		}

		if r.IsWinnerCorrect {
			summary.CurrentStreak++
			if summary.CurrentStreak%StreakInterval == 0 {
				add(&r.StreakBonus, EventTypeStreakBonus, PointsStreakBonus, fmt.Sprintf("Racha de %d aciertos seguidos", summary.CurrentStreak))
			}
		} else {
			summary.CurrentStreak = 0
		}

		r.TotalPoints = r.BasePoints + r.EarlyBonus + r.StreakBonus
		summary.TotalPoints += r.TotalPoints
		summary.Predictions++
		results = append(results, r)
	}

	return results, summary
}

func sign(n int) int {
	switch {
	case n > 0:
		return 1
	case n < 0:
		return -1
	default:
		return 0
	}
}
