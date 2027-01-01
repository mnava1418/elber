import { Text as RNText, useWindowDimensions, type TextProps as RNTextProps } from 'react-native'
import { colors, fonts, type FontName } from '../theme'

export type TextProps = RNTextProps & {
  font?: FontName
  color?: string
  size?: number
}

// The app follows the system's text size up to twice its own. The biggest
// accessibility sizes (3x) would leave a word or two per line.
export const MAX_TEXT_SCALE = 2
// For text in places that can't grow: the top bars, a day of the calendar.
export const TIGHT_TEXT_SCALE = 1.3

/** How much bigger text is drawn, for boxes whose size must follow it. */
export const useTextScale = (max = MAX_TEXT_SCALE) => Math.min(useWindowDimensions().fontScale, max)

// React Native doesn't inherit fonts from parents the way CSS does, so every
// text goes through this one to get the app's font and color.
export default function Text({ font = 'regular', color = colors.text, size = 16, style, ...rest }: TextProps) {
  return (
    <RNText
      maxFontSizeMultiplier={MAX_TEXT_SCALE}
      style={[{ fontFamily: fonts[font], color, fontSize: size, lineHeight: size * 1.5 }, style]}
      {...rest}
    />
  )
}
