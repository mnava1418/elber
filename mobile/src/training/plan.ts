// A training plan, as the training API and the chat's 'training_plan' widget
// send it, and the day helpers of the training screen. Copy of
// web/src/training/plan.ts (itself a copy of Plan in
// backEnd/src/modules/training/domain/plan.ts): change them together.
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
  // The last time the user started it over: its weeks count from here. Missing
  // in the plan cards saved in old messages.
  restartedOn?: string | null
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

// The day the plan's weeks count from.
export const countsFrom = (plan: Pick<TrainingPlan, 'startedOn' | 'restartedOn'>) => plan.restartedOn ?? plan.startedOn

// Last day of the plan as planned (it may be closed before or after).
export const plannedEndOf = (plan: Pick<TrainingPlan, 'startedOn' | 'restartedOn' | 'durationWeeks'>) =>
  addDays(countsFrom(plan), plan.durationWeeks * 7 - 1)

// Days are "YYYY-MM-DD" and their math is done in UTC, like the backend, so
// the user's time zone never shifts them.
export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000)

// The user's today, on their device: the backend never decides it.
export function localToday(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

// A day as the phone's calendar wants it: an instant of that day in the user's
// time zone. Noon, so no clock change moves it to another day. localToday
// turns the picked one back into a day.
export function pickerDate(day: string) {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number)
  return new Date(year, month - 1, date, 12)
}

// The Monday of a day's week: weeks start on Monday, like the streak's.
export function mondayOf(date: string) {
  const weekday = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7
  return addDays(date, -weekday)
}

// The streak's calendar shows this week and the three before it.
export const CALENDAR_WEEKS = 4

export const calendarStartOf = (today: string) => addDays(mondayOf(today), -7 * (CALENDAR_WEEKS - 1))

// "2026-11-17" → "Martes 17 nov".
export function longDay(date: string) {
  const weekday = new Date(`${date}T00:00:00Z`).toLocaleDateString('es-MX', { weekday: 'long', timeZone: 'UTC' })
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${shortDate(date)}`
}
