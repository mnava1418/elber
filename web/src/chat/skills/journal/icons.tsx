import { base, type IconProps as P } from '../../icon-base'

export const DiaryIcon = (p: P) => (<svg {...base(26)} {...p}><path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6Z" /><path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2M10 8h5M10 11.5h5" /></svg>)
// The same at the size of a tool step.
export const JournalIcon = (p: P) => <DiaryIcon width={13} height={13} strokeWidth={2} {...p} />
