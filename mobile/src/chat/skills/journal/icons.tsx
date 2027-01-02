import { Path } from 'react-native-svg'
import { icon } from '../../../components/icons'

export const DiaryIcon = icon(
  26,
  <>
    <Path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6Z" />
    <Path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2M10 8h5M10 11.5h5" />
  </>,
)

// The same at the size of a tool step.
export const JournalIcon = icon(
  13,
  <>
    <Path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6Z" />
    <Path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2M10 8h5M10 11.5h5" />
  </>,
  2,
)
