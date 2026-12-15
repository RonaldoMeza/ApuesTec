package scoring

import (
	"testing"
	"time"
)

func prediction(ph, pa, rh, ra int) FinishedPrediction {
	start := time.Date(2026, 6, 20, 18, 0, 0, 0, time.UTC)
	return FinishedPrediction{PredictedHome: ph, PredictedAway: pa, RealHome: rh, RealAway: ra, StartsAt: start, CreatedAt: start.Add(-time.Hour)}
}

func TestEvaluatePoints(t *testing.T) {
	cases := []struct {
		name  string
		input FinishedPrediction
		want  int
	}{
		{"exact", prediction(2, 1, 2, 1), 10},
		{"exact goalless draw", prediction(0, 0, 0, 0), 10},
		{"winner and difference", prediction(3, 2, 2, 1), 5},
		{"winner only", prediction(3, 0, 2, 1), 3},
		{"miss", prediction(0, 1, 2, 1), 0},
	}
	for _, c := range cases {
		results, _ := Evaluate([]FinishedPrediction{c.input})
		if results[0].TotalPoints != c.want {
			t.Errorf("%s: got %d want %d", c.name, results[0].TotalPoints, c.want)
		}
		sum := 0
		for _, e := range results[0].Events {
			sum += e.Points
		}
		if sum != results[0].TotalPoints {
			t.Errorf("%s: events sum %d, total %d", c.name, sum, results[0].TotalPoints)
		}
	}
}

func TestEvaluateEarlyBonus(t *testing.T) {
	p := prediction(0, 1, 2, 1)
	p.CreatedAt = p.StartsAt.Add(-25 * time.Hour)
	results, _ := Evaluate([]FinishedPrediction{p})
	if results[0].EarlyBonus != 1 || results[0].TotalPoints != 1 {
		t.Errorf("unexpected early bonus: %+v", results[0])
	}
}

func TestEvaluateStreak(t *testing.T) {
	hit, miss := prediction(1, 0, 2, 0), prediction(0, 1, 1, 0)
	results, summary := Evaluate([]FinishedPrediction{hit, hit, hit, hit, hit, hit, miss, hit})

	for i, want := range []int{0, 0, 2, 0, 0, 2, 0, 0} {
		if results[i].StreakBonus != want {
			t.Errorf("match %d: streak bonus %d want %d", i+1, results[i].StreakBonus, want)
		}
	}
	if summary.CurrentStreak != 1 {
		t.Errorf("current streak %d want 1", summary.CurrentStreak)
	}
}
