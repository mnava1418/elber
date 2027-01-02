// Copy of web/src/skills/useSuggestions.ts: change both together.
import { useEffect, useState } from 'react'
import type { Suggestion } from '../chat/section'
import { listSkills } from './api'

// The suggestions of an empty chat, without those of a skill that is off:
// Elber would only answer that it isn't active. `visible`: whether the empty
// chat is on screen. Opening a saved conversation never asks the backend.
export function useSuggestions(suggestions: Suggestion[], visible: boolean): string[] {
  // null until known: a skill's suggestion waits, rather than show and vanish.
  const [off, setOff] = useState<string[] | null>(null)
  // Once per visit to the page: the switches are on another one.
  const needed = visible && off === null && suggestions.some(({ skill }) => skill)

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
