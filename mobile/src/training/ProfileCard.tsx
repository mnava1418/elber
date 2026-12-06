import { StyleSheet, View } from 'react-native'
import { Text } from '../components'
import { colors } from '../theme'
import type { LEVELS, PLACES, TrainingProfile } from './api'
import { numberText } from './form'
import { Kicker, TrCard } from './pieces'

export const LEVEL_LABEL: Record<(typeof LEVELS)[number], string> = { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' }
export const PLACE_LABEL: Record<(typeof PLACES)[number], string> = { gym: 'Gimnasio', home: 'Casa', mixed: 'Gimnasio y casa' }

// What Elber knows to coach the user (web/src/training/ProfileCard.tsx). He
// fills it in while talking; editing it here arrives in phase 11.
export function ProfileCard({ profile }: { profile: TrainingProfile }) {
  const rows: [string, string | null][] = [
    ['Objetivo', profile.goal],
    ['Nivel', profile.level && LEVEL_LABEL[profile.level]],
    ['Días por semana', numberText(profile.daysPerWeek) || null],
    ['Minutos por sesión', numberText(profile.minutesPerSession) || null],
    ['Dónde entrenas', profile.place && PLACE_LABEL[profile.place]],
    ['Equipo', profile.equipment],
    ['Lesiones', profile.injuries],
    ['Preferencias', profile.preferences],
    ['Estatura', profile.heightCm === null ? null : `${profile.heightCm} cm`],
  ]
  return (
    <TrCard>
      <Kicker>Tu perfil</Kicker>
      <View style={styles.list}>
        {rows.map(([label, value]) => (
          <View key={label} accessible accessibilityLabel={`${label}: ${value ?? 'sin definir'}`}>
            <Text size={12.5} color={colors.textMuted}>
              {label}
            </Text>
            <Text size={15} color={value ? colors.textHeading : colors.placeholder}>
              {value ?? 'Sin definir'}
            </Text>
          </View>
        ))}
      </View>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  list: { gap: 12 },
})
