import { useCallback, useEffect, useState } from 'react'
import { Alert } from 'react-native'
import { ApiError, NetworkError } from '../lib/api'
import { listSkills, setSkillEnabled, type SkillSwitch } from './api'

function errorText(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.code === 'TOO_MANY_REQUESTS') return 'Demasiadas peticiones seguidas. Espera unos minutos.'
  if (error instanceof NetworkError) return 'No pudimos conectar con Elber.'
  // The cause stays in the logs, for whoever debugs it (a warning: an error
  // would cover the screen in development).
  console.warn(error)
  return fallback
}

// The Skills screen: the list and its switches (web/src/skills/useSkills.ts).
export function useSkills() {
  // null until loaded.
  const [skills, setSkills] = useState<SkillSwitch[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // The ones being saved: their switch waits for the backend's answer.
  const [saving, setSaving] = useState<string[]>([])

  const load = useCallback(async () => {
    try {
      setSkills(await listSkills())
      setError(null)
    } catch (cause) {
      setError(errorText(cause, 'No pudimos cargar tus skills.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Its state updates come after the await, not during the effect.
    // oxlint-disable-next-line react/set-state-in-effect
    void load()
  }, [load])

  const retry = () => {
    setLoading(true)
    void load()
  }

  const toggle = async ({ id, enabled }: SkillSwitch) => {
    setSaving((ids) => [...ids, id])
    try {
      const saved = await setSkillEnabled(id, !enabled)
      setSkills((list) => list?.map((skill) => (skill.id === id ? saved : skill)) ?? null)
    } catch (cause) {
      Alert.alert('No se pudo guardar', errorText(cause, 'Inténtalo de nuevo.'))
    } finally {
      setSaving((ids) => ids.filter((other) => other !== id))
    }
  }

  return { skills, loading, error, retry, saving, toggle }
}
