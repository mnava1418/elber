import type { ReactNode } from 'react'
import Svg, { Circle, G, Path } from 'react-native-svg'
import { brand, chatColors, colors } from '../../../theme'

// OpenWeather's icon codes ("10d": rain, day) as line icons. Copy of
// web/src/chat/skills/weather/WeatherIcon.tsx, with the colors of WeatherCard.css.
// https://openweathermap.org/weather-conditions
type Kind = 'clear' | 'partly' | 'clouds' | 'rain' | 'storm' | 'snow' | 'mist'

const KIND: Record<string, Kind> = {
  '01': 'clear',
  '02': 'partly',
  '03': 'clouds',
  '04': 'clouds',
  '09': 'rain',
  '10': 'rain',
  '11': 'storm',
  '13': 'snow',
  '50': 'mist',
}

const COLOR: Record<Kind, string> = {
  clear: brand.orange,
  partly: brand.orange,
  clouds: colors.text,
  rain: chatColors.weatherRain,
  storm: chatColors.warn,
  snow: chatColors.inkStrong,
  mist: colors.text,
}

const sun = (
  <>
    <Circle cx="12" cy="12" r="4" />
    <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
  </>
)
const moon = <Path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />
const cloud = <Path d="M7 19h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 10.5 4.25 4.25 0 0 0 7 19Z" />
// Smaller cloud, lower right, for "partly cloudy". Filled with the card's
// background so it hides the sun behind it.
const smallCloud = (
  <Path d="M10 20h8a3.2 3.2 0 0 0 .4-6.38A4.8 4.8 0 0 0 9.2 13.6 3.4 3.4 0 0 0 10 20Z" fill={chatColors.weatherBg} stroke={colors.text} />
)
// Cloud raised to leave room for rain, snow or lightning below.
const highCloud = <Path d="M7 15h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 6.5 4.25 4.25 0 0 0 7 15Z" />

const DRAW: Record<Kind, (night: boolean) => ReactNode> = {
  clear: (night) => (night ? moon : sun),
  partly: (night) => (
    <>
      <G transform="translate(-3.5 -3.5) scale(0.8)">{night ? moon : sun}</G>
      {smallCloud}
    </>
  ),
  clouds: () => cloud,
  rain: () => (
    <>
      {highCloud}
      <Path d="M8.5 18l-1 3M12.5 18l-1 3M16.5 18l-1 3" />
    </>
  ),
  storm: () => (
    <>
      {highCloud}
      <Path d="m12.5 15-2 3.5h3l-2 3.5" />
    </>
  ),
  snow: () => (
    <>
      {highCloud}
      <Path d="M8.5 19h.01M12 21h.01M15.5 19h.01" strokeWidth={2.6} />
    </>
  ),
  mist: () => <Path d="M4 9h16M3 13h18M5 17h14" />,
}

export function WeatherIcon({ code, size = 24 }: { code: string; size?: number }) {
  const kind = KIND[code.slice(0, 2)] ?? 'clouds'
  const night = code.endsWith('n')
  // At night the sun of clear and partly cloudy is a moon, in mint.
  const color = night && (kind === 'clear' || kind === 'partly') ? brand.mint : COLOR[kind]
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {DRAW[kind](night)}
    </Svg>
  )
}
