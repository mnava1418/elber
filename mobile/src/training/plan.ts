// A training plan, as the training API and the chat's 'training_plan' widget
// send it. Copy of web/src/training/plan.ts (itself a copy of Plan in
// backEnd/src/modules/training/domain/plan.ts): change them together. Only
// what the chat's widget needs so far; the training page brings the rest
// (phase 10).
export interface PlanExercise {
  name: string
  sets: number
  reps: string
  weightLb: number | null
  restSeconds: number | null
  notes: string | null
}

export interface PlanRoutine {
  id: string
  name: string
  exercises: PlanExercise[]
}

export interface TrainingPlan {
  id: string
  name: string
  goal: string | null
  notes: string | null
  status: 'active' | 'closed'
  startedOn: string
  durationWeeks: number
  daysPerWeek: number
  routines: PlanRoutine[]
  closedOn: string | null
}

// A plan Elber prepared, waiting for the user to start it in the training page.
export interface ReadyPlan {
  name: string
  goal: string | null
  notes: string | null
  durationWeeks: number
  daysPerWeek: number
  routines: PlanRoutine[]
  preparedOn: string
}

// What the chat's 'training_plan' widget shows: a plan, or the one ready to
// start (marked with status 'ready').
export type PlanCardData = TrainingPlan | (ReadyPlan & { status: 'ready' })

// "2026-11-20" → "20 nov" ("20 nov 2026" withYear). Read as UTC: the date is
// a day, not an instant.
export const shortDate = (date: string, withYear = false) =>
  new Date(`${date}T00:00:00Z`)
    .toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: withYear ? 'numeric' : undefined, timeZone: 'UTC' })
    .replaceAll('.', '')

// 150 → "2:30", 60 → "1 min", 45 → "45 s": how a rest is said in a gym.
export function restLabel(seconds: number) {
  if (seconds < 60) return `${seconds} s`
  const min = Math.floor(seconds / 60)
  const sec = seconds % 60
  return sec ? `${min}:${String(sec).padStart(2, '0')}` : `${min} min`
}
