import { base, type IconProps as P } from '../../icon-base'

export const TrainingIcon = (p: P) => (<svg {...base(26)} {...p}><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11" /></svg>)
// The same at the size of a tool step.
export const DumbbellIcon = (p: P) => <TrainingIcon width={13} height={13} strokeWidth={2} {...p} />
