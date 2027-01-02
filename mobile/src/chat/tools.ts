// Copy of web/src/chat/tools.ts: change both together.
import type { ToolUi } from './skill'
import { SKILLS } from './skills'
import { webSearch } from './skills/web-search'
import type { ToolStep } from './types'

const TOOLS = new Map(SKILLS.flatMap(({ tools }) => Object.entries(tools)))

// How to show a tool, by its name in the backend. One this version of the app
// doesn't know (a newer backend) shows as a web search.
export const toolUi = (name: string): ToolUi => TOOLS.get(name) ?? webSearch.tools.WebSearch

// "2 pasos · Buscó en la web y leyó 1 página": what Elber did, once it answered.
export function stepsSummary(steps: ToolStep[]) {
  // A set: several tools may say the same (all the coach's reads).
  const said = new Set<string>()
  for (const tool of TOOLS.values()) {
    const times = steps.filter((s) => toolUi(s.tool) === tool).length
    if (times) said.add(tool.done(times))
  }
  const parts = [...said]
  const desc = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}` : parts.join('')
  return `${steps.length === 1 ? '1 paso' : `${steps.length} pasos`} · ${desc.charAt(0).toUpperCase()}${desc.slice(1)}`
}
