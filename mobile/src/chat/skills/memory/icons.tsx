import { Path } from 'react-native-svg'
import { icon } from '../../../components/icons'

export const BookmarkIcon = icon(13, <Path d="M6 3h12v18l-6-4-6 4Z" />, 2)

export const TodoIcon = icon(
  13,
  <>
    <Path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z" />
    <Path d="m8.5 12 2.5 2.5 4.5-5" />
  </>,
  2,
)

export const NoteIcon = icon(
  13,
  <>
    <Path d="M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1Z" />
    <Path d="M9 8h6M9 12h6M9 16h3" />
  </>,
  2,
)
