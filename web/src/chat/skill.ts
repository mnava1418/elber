import type { ComponentType, ReactNode, SVGProps } from 'react'

// What a skill looks like in the chat. Each one has its own folder in skills/,
// like in the backend (modules/chat/skills), with its texts, icons and cards.

export interface ToolUi {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** While it runs, and in the list of steps: "Consultando el clima". */
  label: string
  /** In the summary of a finished answer: "consultó el clima 2 veces". Said once if several tools share it. */
  done(times: number): string
  /** What goes after the label's colon, from what the backend sends. As it comes when left out. */
  detail?(detail: string): string
}

export interface SkillUi {
  /** By the tool's name in the backend, in the order the summary tells them. */
  tools: Record<string, ToolUi>
  /** Its cards, by widget type. `data` is whatever the backend's skill shows. */
  widgets?: Record<string, (data: unknown) => ReactNode>
}
