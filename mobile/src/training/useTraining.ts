import { useCallback, useEffect, useState } from 'react'
import { ApiError, NetworkError } from '../lib/api'
import { getPage, type TrainingPage } from './api'
import { calendarStartOf, localToday } from './plan'

// What the user reads when loading fails (web/src/training/useTraining.ts).
export function errorText(error: unknown) {
  if (error instanceof ApiError && error.code === 'TOO_MANY_REQUESTS') return 'Demasiadas peticiones seguidas. Espera unos minutos y vuelve a intentarlo.'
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

// The training screen's data (web/src/training/useTraining.ts), read only
// for now: its actions arrive in phase 11. Unlike the web's page, the screen
// may stay open across midnight, so "today" is taken again on every load.
export function useTraining() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    const today = localToday()
    const calendarStart = calendarStartOf(today)
    try {
      const page = await getPage(today, calendarStart)
      setLoaded({ today, calendarStart, page })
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

  return { loaded, error, refreshing, refresh, reload: load }
}
