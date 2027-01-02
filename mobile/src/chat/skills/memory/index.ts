// Copy of web/src/chat/skills/memory/index.ts: change both together.
import type { SkillUi } from '../../skill'
import { BookmarkIcon, NoteIcon, TodoIcon } from './icons'

export const memory: SkillUi = {
  tools: {
    remember: { icon: BookmarkIcon, label: 'Recordando', done: (n) => (n === 1 ? 'guardó 1 dato' : `guardó ${n} datos`) },
    forget: { icon: BookmarkIcon, label: 'Olvidando', done: (n) => (n === 1 ? 'olvidó 1 dato' : `olvidó ${n} datos`) },
    list_todos: { icon: TodoIcon, label: 'Revisando tus pendientes', done: () => 'revisó tus pendientes' },
    add_todo: { icon: TodoIcon, label: 'Agregando pendiente', done: (n) => (n === 1 ? 'agregó 1 pendiente' : `agregó ${n} pendientes`) },
    complete_todo: { icon: TodoIcon, label: 'Completando', done: (n) => (n === 1 ? 'completó 1 pendiente' : `completó ${n} pendientes`) },
    search_notes: { icon: NoteIcon, label: 'Buscando en tus notas', done: () => 'buscó en tus notas' },
    read_note: { icon: NoteIcon, label: 'Leyendo nota', done: (n) => (n === 1 ? 'leyó 1 nota' : `leyó ${n} notas`) },
    save_note: { icon: NoteIcon, label: 'Guardando nota', done: (n) => (n === 1 ? 'guardó 1 nota' : `guardó ${n} notas`) },
    update_note: { icon: NoteIcon, label: 'Actualizando nota', done: (n) => (n === 1 ? 'actualizó 1 nota' : `actualizó ${n} notas`) },
    link_notes: { icon: NoteIcon, label: 'Enlazando notas', done: (n) => (n === 1 ? 'enlazó 2 notas' : `hizo ${n} enlaces`) },
  },
}
