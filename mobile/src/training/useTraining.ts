import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert } from 'react-native'
import { ApiError, NetworkError } from '../lib/api'
import {
  addMeasurement, closePlan, deleteMeasurement, discardReadyPlan, getPage, markSession, restartPlan, startReadyPlan, unmarkSession, updatePlan, updateProfile, updateReadyPlan,
  type MeasurementDraft, type PlanDraft, type TrainingPage, type TrainingProfile,
} from './api'
import { calendarStartOf, localToday } from './plan'

// What the user reads when something fails: the backend's codes they can
// act on (web/src/training/useTraining.ts).
export function errorText(error: unknown) {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'TOO_MANY_REQUESTS': return 'Demasiadas peticiones seguidas. Espera unos minutos y vuelve a intentarlo.'
      case 'PLAN_CLOSED': return 'Ese plan ya estaba cerrado.'
      case 'READY_PLAN_NOT_FOUND': return 'Ese plan ya no está listo: lo iniciaste o lo descartaste. Desliza hacia abajo para recargar.'
      case 'PLAN_ALREADY_ACTIVE': return 'Ya tienes un plan activo. Desliza hacia abajo para recargar.'
      case 'ROUTINE_NOT_FOUND': return 'Esa rutina no estaba en tu plan ese día.'
      // The message names the field: "routines[0].exercises[1].sets must be...".
      case 'INVALID_TRAINING_DATA':
      case 'INVALID_BODY': return `Revisa los datos: ${error.message}`
    }
  }
  if (error instanceof NetworkError) return 'No pudimos conectar con Elber. Revisa tu conexión.'
  // The cause stays in the console, for whoever debugs it.
  console.error(error)
  return error instanceof ApiError ? `Algo salió mal (${error.status} ${error.code}). Inténtalo de nuevo.` : 'Algo salió mal. Inténtalo de nuevo.'
}

// What one load brought, with the day it was loaded for.
export interface Loaded {
  today: string
  calendarStart: string
  page: TrainingPage
}

// The training screen's data and actions (web/src/training/useTraining.ts).
// After each change it reloads everything: the streak, the next routine, the
// history and the charts all depend on it, and the backend computes them.
// Unlike the web's page, the screen may stay open across midnight, so
// "today" is taken again on every load.
export function useTraining() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [busy, setBusy] = useState(false)
  // The day of what is on screen: actions are for that day, not the clock's.
  const todayRef = useRef(localToday())

  const load = useCallback(async () => {
    const today = localToday()
    const calendarStart = calendarStartOf(today)
    try {
      const page = await getPage(today, calendarStart)
      setLoaded({ today, calendarStart, page })
      todayRef.current = today
      setError(null)
    } catch (e) {
      // With data on screen, it stays: only the message is new.
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    // Its state updates come after the await, not during the effect.
    // oxlint-disable-next-line react/set-state-in-effect
    void load()
  }, [load])

  // Pull to refresh: the spinner stays until the page answers.
  const refresh = useCallback(async () => {
    setRefreshing(true)
    await load()
    setRefreshing(false)
  }, [load])

  // Resolves to whether it worked, so a form knows whether to close. A
  // failure shows as a native alert, which also appears over a form's sheet.
  const run = useCallback(
    async (action: (today: string) => Promise<unknown>) => {
      setBusy(true)
      try {
        await action(todayRef.current)
        await load()
        return true
      } catch (e) {
        Alert.alert('No se pudo guardar', errorText(e))
        return false
      } finally {
        setBusy(false)
      }
    },
    [load],
  )

  return {
    loaded,
    error,
    refreshing,
    refresh,
    reload: load,
    busy,
    mark: (date: string, routineId: string | null) => run((today) => markSession(date, routineId, today)),
    unmark: (date: string) => run(() => unmarkSession(date)),
    restart: (planId: string) => run((today) => restartPlan(planId, today)),
    close: (planId: string) => run((today) => closePlan(planId, today)),
    savePlan: (planId: string, draft: PlanDraft) => run(() => updatePlan(planId, draft)),
    saveReadyPlan: (draft: PlanDraft) => run(() => updateReadyPlan(draft)),
    discardReadyPlan: () => run(() => discardReadyPlan()),
    startReadyPlan: (closeActive: boolean) => run((today) => startReadyPlan(today, closeActive)),
    saveProfile: (changes: Partial<TrainingProfile>) => run(() => updateProfile(changes)),
    addMeasurement: (draft: MeasurementDraft) => run(() => addMeasurement(draft)),
    deleteMeasurement: (id: string) => run(() => deleteMeasurement(id)),
  }
}
