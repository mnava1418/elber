// Copy of web/src/chat/skills/weather/index.tsx: change both together.
import type { SkillUi } from '../../skill'
import { CloudIcon } from './icons'
import type { WeatherReport } from './weather'
import { WeatherCard } from './WeatherCard'

export const weather: SkillUi = {
  badge: { id: 'weather', icon: CloudIcon, color: 'cyan' },
  tools: {
    get_weather: {
      icon: CloudIcon,
      label: 'Consultando el clima',
      done: (n) => (n === 1 ? 'consultó el clima' : `consultó el clima ${n} veces`),
      // Without a place it is the user's location.
      detail: (place) => place || 'tu ubicación',
    },
  },
  widgets: {
    weather: (data) => <WeatherCard report={data as WeatherReport} />,
  },
}
