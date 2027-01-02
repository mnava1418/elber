import type { SkillUi } from '../../skill'
import { GlobeIcon, PageIcon } from './icons'

// Not a skill in the backend (it is part of the agent), but it shows its steps
// the same way.
export const webSearch = {
  tools: {
    WebSearch: {
      icon: GlobeIcon,
      label: 'Buscando en la web',
      done: (n) => (n === 1 ? 'buscó en la web' : `hizo ${n} búsquedas`),
    },
    WebFetch: {
      icon: PageIcon,
      label: 'Leyendo una página',
      done: (n) => (n === 1 ? 'leyó 1 página' : `leyó ${n} páginas`),
      // The domain is enough: "Leyendo una página: ejemplo.com".
      detail: (url) => {
        try {
          return new URL(url).hostname.replace(/^www\./, '')
        } catch {
          return url
        }
      },
    },
  },
} satisfies SkillUi
