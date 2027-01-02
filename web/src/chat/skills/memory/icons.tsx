import { base, type IconProps as P } from '../../icon-base'

export const BookmarkIcon = (p: P) => (<svg {...base(13)} strokeWidth={2} {...p}><path d="M6 3h12v18l-6-4-6 4Z" /></svg>)
export const TodoIcon = (p: P) => (<svg {...base(13)} strokeWidth={2} {...p}><rect x="4" y="4" width="16" height="16" rx="3" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>)
export const NoteIcon = (p: P) => (<svg {...base(13)} strokeWidth={2} {...p}><path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z" /><path d="M9 8h6M9 12h6M9 16h3" /></svg>)
