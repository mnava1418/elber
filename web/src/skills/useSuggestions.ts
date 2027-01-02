import { useEffect, useState } from 'react'
import type { Suggestion } from '../chat/section'
import { listSkills } from './api'

// The suggestions of an empty chat, without those of a skill that is off:
// Elber would only answer that it isn't active.
export function useSuggestions(suggestions: Suggestion[]): string[] {
  // null until known: a skill's suggestion waits, rather than show and vanish.
  const [off, setOff] = useState<string[] | null>(null)
  const needed = suggestions.some(({ skill }) => skill)

  useEffect(() => {
    if (!needed) return
    let cancelled = false
    listSkills().then(
      (skills) => { if (!cancelled) setOff(skills.filter(({ enabled }) => !enabled).map(({ id }) => id)) },
      // They are only hints: if this fails, show them all.
      () => { if (!cancelled) setOff([]) },
    )
    return () => { cancelled = true }
  }, [needed])

  return suggestions.filter(({ skill }) => !skill || (off !== null && !off.includes(skill))).map(({ text }) => text)
}
