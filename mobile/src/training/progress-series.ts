import type { ExerciseSeries, TrainingProgress } from './api'
import type { ChartPoint } from './chart-layout'
import { MEASURES, type MeasureKey } from './measures'
import { daysBetween, shortDate } from './plan'

// What the progress card charts, apart from the component so it can be
// tested. Same as in web/src/training/ProgressCard.tsx.

// Bodyweight exercises have no weight to chart.
export const chartableExercises = (progress: TrainingProgress) => progress.exercises.filter((e) => e.points.some((p) => p.weightLb !== null))

// Only the measurements the user has taken at least once.
export const chartableMeasures = (progress: TrainingProgress) => MEASURES.filter(({ key }) => progress.measurements.some((m) => m[key] !== null))

// Plans are evenly spaced: what matters is one plan after another.
export const exercisePoints = (exercise: ExerciseSeries | undefined): ChartPoint[] =>
  (exercise?.points ?? [])
    .filter((p) => p.weightLb !== null)
    .map((p, i) => ({ x: i, value: p.weightLb!, label: p.planName, detail: `${p.sets}×${p.reps} · desde el ${shortDate(p.startedOn, true)}` }))

// Measurements are spaced by date: a gap of two months looks like one.
export function measurePoints(progress: TrainingProgress, key: MeasureKey | undefined): ChartPoint[] {
  const first = progress.measurements[0]?.date
  if (!key || !first) return []
  return progress.measurements
    .filter((m) => m[key] !== null)
    .map((m) => ({ x: daysBetween(first, m.date), value: m[key]!, label: shortDate(m.date) }))
}
