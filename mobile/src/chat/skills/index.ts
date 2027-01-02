// Copy of web/src/chat/skills/index.ts: change both together.
import type { SkillUi } from '../skill'
import { bugs } from './bugs'
import { journal } from './journal'
import { memory } from './memory'
import { training } from './training'
import { weather } from './weather'
import { webSearch } from './web-search'

// A new skill only needs its folder and its line here. In the order the
// summary of an answer tells what Elber did.
export const SKILLS: SkillUi[] = [weather, webSearch, memory, bugs, journal, training]
