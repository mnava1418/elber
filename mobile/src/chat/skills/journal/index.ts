// Copy of web/src/chat/skills/journal/index.ts: change both together.
import type { SkillUi } from '../../skill'
import { JournalIcon } from './icons'

// The diary's tools, only used in its own section.
export const journal: SkillUi = {
  tools: {
    list_months: { icon: JournalIcon, label: 'Revisando tu diario', done: () => 'revisó tu diario' },
    read_month: { icon: JournalIcon, label: 'Leyendo tu diario', done: (n) => (n === 1 ? 'leyó 1 mes de tu diario' : `leyó ${n} meses de tu diario`) },
    save_entry: { icon: JournalIcon, label: 'Guardando en tu diario', done: () => 'guardó tu diario' },
  },
}
