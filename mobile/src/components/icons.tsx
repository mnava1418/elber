import type { ReactNode } from 'react'
import Svg, { Circle, Path } from 'react-native-svg'
import { colors } from '../theme'

// The web's stroke icons (web/src/chat/icons.tsx), drawn with react-native-svg.
// Bring them over as the screens need them.
type IconProps = { size?: number; color?: string; strokeWidth?: number }

// Exported for the skills' icons (src/chat/skills/<skill>/icons.tsx).
export function icon(defaultSize: number, paths: ReactNode, defaultStroke = 1.8) {
  return function Icon({ size = defaultSize, color = colors.accent, strokeWidth = defaultStroke }: IconProps) {
    return (
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {paths}
      </Svg>
    )
  }
}

export const ChatIcon = icon(
  26,
  <>
    <Path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
    <Path d="M8 10h8M8 13.5h5" />
  </>,
)

export const SendIcon = icon(16, <Path d="M5 12h14M13 6l6 6-6 6" />, 2.2)

export const LogoutIcon = icon(
  16,
  <>
    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <Path d="m16 17 5-5-5-5" />
    <Path d="M21 12H9" />
  </>,
)

// Voice calls.
export const PhoneIcon = icon(18, <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />)

export const HangUpIcon = icon(20, <Path d="M3.5 14.5c4.7-4.6 12.3-4.6 17 0l-2 2.5-3.5-1.5v-2.6a11 11 0 0 0-6 0v2.6L5.5 17Z" />, 2)

// A chevron pointing left: the back button of the sections' screens.
export const BackIcon = icon(22, <Path d="m15 6-6 6 6 6" />, 2)

export const AlertIcon = icon(
  18,
  <>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 8v4.5M12 16h.01" />
  </>,
  2,
)

export const ClockIcon = icon(
  15,
  <>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M12 7v5l3 2" />
  </>,
  2,
)

export const RefreshIcon = icon(
  14,
  <>
    <Path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
    <Path d="M21 3v5h-5" />
  </>,
  2,
)

export const WifiOffIcon = icon(
  15,
  <>
    <Path d="M2 2l20 20" />
    <Path d="M8.5 16.5a5 5 0 0 1 7 0" />
    <Path d="M5 12.9a10 10 0 0 1 5.2-2.8" />
    <Path d="M19 12.9a10 10 0 0 0-2.3-1.6" />
    <Path d="M12 20h.01" />
  </>,
  2,
)

// Chat: tool steps, sources and copying.
export const CheckIcon = icon(14, <Path d="m5 12 5 5L20 7" />, 2.4)

export const ChevronIcon = icon(14, <Path d="m6 9 6 6 6-6" />, 2)

export const CopyIcon = icon(
  14,
  <>
    <Path d="M11 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" />
    <Path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
  </>,
)

// The training and diary icons at the size of a tool step.
// The conversations drawer.
export const PlusIcon = icon(16, <Path d="M12 5v14M5 12h14" />, 2)

export const CloseIcon = icon(20, <Path d="M6 6l12 12M18 6 6 18" />, 2)

export const EditIcon = icon(
  15,
  <>
    <Path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    <Path d="m14.5 5.5 3 3" />
  </>,
)

export const TrashIcon = icon(
  15,
  <>
    <Path d="M4 7h16M10 11v6M14 11v6" />
    <Path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </>,
)

// The tab bar.
export const HomeIcon = icon(
  24,
  <>
    <Path d="m3 10.5 9-7.5 9 7.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    <Path d="M9.5 21v-7h5v7" />
  </>,
)

export const SettingsIcon = icon(
  24,
  <>
    <Path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
    <Circle cx={16} cy={7} r={3} />
    <Circle cx={8} cy={17} r={3} />
  </>,
)

// Elber's skills.
export const SparkIcon = icon(24, <Path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z" />)
