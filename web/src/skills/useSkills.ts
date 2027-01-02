import { useEffect, useState } from 'react'
import { ApiError } from '../lib/api'
import { listSkills, setSkillEnabled, type SkillSwitch } from './api'

function errorText(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.code === 'TOO_MANY_REQUESTS') return 'Demasiadas peticiones seguidas. Espera unos minutos.'
  if (error instanceof TypeError) return 'No pudimos conectar con Elber.'
  // The cause stays in the console, for whoever debugs it.
  console.error(error)
  return fallback
}

// The Skills page: the list and its switches.
export function useSkills() {
  // null until loaded.
  const [skills, setSkills] = useState<SkillSwitch[] | null>(null)
  // The ones being saved: their switch waits for the backend's answer.
  const [saving, setSaving] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    listSkills().then(
      (list) => { if (!cancelled) setSkills(list) },
      (cause) => { if (!cancelled) setError(errorText(cause, 'No pudimos cargar tus skills.')) },
    )
    return () => { cancelled = true }
  }, [])

  const toggle = async ({ id, enabled }: SkillSwitch) => {
    setError(null)
    setSaving((ids) => [...ids, id])
    try {
      const saved = await setSkillEnabled(id, !enabled)
      setSkills((list) => list?.map((skill) => (skill.id === id ? saved : skill)) ?? null)
    } catch (cause) {
      setError(errorText(cause, 'No pudimos guardar el cambio. Inténtalo de nuevo.'))
    } finally {
      setSaving((ids) => ids.filter((other) => other !== id))
    }
  }

  return { skills, saving, error, toggle }
}
