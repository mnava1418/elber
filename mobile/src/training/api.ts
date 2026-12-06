import { apiGetAuth } from '../lib/api'
import type { ReadyPlan, TrainingPlan } from './plan'

// Contract of the backend's training API (/training). Copy of
// web/src/training/api.ts (itself a copy of backEnd/src/modules/training):
// change them together. Only the reads so far; the training screen's
// actions arrive in phase 11.
const API = '/training'

export interface TrainingSession {
  date: string
  planId: string | null
  routineId: string | null
  routineName: string | null
}

export interface BodyMeasurement {
  id: string
  date: string
  weightKg: number
  bodyFatPct: number | null
  waistCm: number | null
  hipCm: number | null
  chestCm: number | null
  armCm: number | null
  thighCm: number | null
}

export interface TrainingSummary {
  today: string
  todaySession: TrainingSession | null
  streak: {
    // Weeks in a row meeting their target. This week only counts once it is met.
    weeks: number
    currentWeek: { weekStart: string; done: number; target: number }
    totalDays: number
  }
  activePlan: { id: string; name: string; startedOn: string; plannedEndOn: string } | null
  nextRoutine: { id: string; name: string } | null
  lastMeasurement: BodyMeasurement | null
  measurementDue: boolean
}

export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export const PLACES = ['gym', 'home', 'mixed'] as const

// Every field is null until known.
export interface TrainingProfile {
  goal: string | null
  level: (typeof LEVELS)[number] | null
  daysPerWeek: number | null
  minutesPerSession: number | null
  place: (typeof PLACES)[number] | null
  equipment: string | null
  injuries: string | null
  preferences: string | null
  heightCm: number | null
}

// An exercise's target in each plan it was in, oldest plan first.
export interface ExerciseSeries {
  key: string
  name: string
  points: { planId: string; planName: string; startedOn: string; sets: number; reps: string; weightLb: number | null }[]
}

export interface TrainingProgress {
  exercises: ExerciseSeries[]
  // Oldest first.
  measurements: BodyMeasurement[]
}

// Everything the screen shows, in one request (the API is rate limited per IP).
export interface TrainingPage {
  summary: TrainingSummary
  // Newest first: the active one, then the history.
  plans: TrainingPlan[]
  // The plan Elber prepared, until the user starts it.
  readyPlan: ReadyPlan | null
  // From the calendar's first day to today, oldest first.
  sessions: TrainingSession[]
  profile: TrainingProfile
  progress: TrainingProgress
}

export const getPage = (today: string, from: string) => apiGetAuth<TrainingPage>(`${API}/page?today=${today}&from=${from}`)

// Only the summary: what Inicio's training card shows.
export const getSummary = (today: string) => apiGetAuth<TrainingSummary>(`${API}/summary?today=${today}`)
