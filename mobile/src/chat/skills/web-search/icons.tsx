import { Circle, Path } from 'react-native-svg'
import { icon } from '../../../components/icons'

export const GlobeIcon = icon(
  13,
  <>
    <Circle cx="12" cy="12" r="9" />
    <Path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </>,
  2,
)

export const PageIcon = icon(
  13,
  <>
    <Path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <Path d="M14 3v6h6M8 13h8M8 17h5" />
  </>,
  2,
)
