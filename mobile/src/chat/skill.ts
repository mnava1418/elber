// Copy of web/src/chat/skill.ts: change both together.
import type { ComponentType, ReactNode } from 'react'

// What a skill looks like in the chat. Each one has its own folder in skills/,
// like in the backend (modules/chat/skills), with its texts, icons and cards.

export interface ToolUi {
  icon: ComponentType<{ size?: number; color?: string }>
  /** While it runs, and in the list of steps: "Consultando el clima". */
  label: string
  /** In the summary of a finished answer: "consultó el clima 2 veces". Said once if several tools share it. */
  done(times: number): string
  /** What goes after the label's colon, from what the backend sends. As it comes when left out. */
  detail?(detail: string): string
}

/** How a skill looks on the Skills page. */
export interface SkillBadgeUi {
  /** The skill's id in the backend. */
  id: string
  icon: ComponentType<{ size?: number; color?: string }>
  /** One of the brand's colors. */
  color: 'cyan' | 'orange' | 'mint'
}

export interface SkillUi {
  /** Only for the ones with a switch. */
  badge?: SkillBadgeUi
  /** By the tool's name in the backend, in the order the summary tells them. */
  tools: Record<string, ToolUi>
  /** Its cards, by widget type. `data` is whatever the backend's skill shows. */
  widgets?: Record<string, (data: unknown) => ReactNode>
}
