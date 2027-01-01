import { Pressable, StyleSheet, View } from 'react-native'
import { Text, TIGHT_TEXT_SCALE } from '../components'
import { colors } from '../theme'
import type { TrainingSession, TrainingSummary } from './api'
import { Kicker, Muted, TrCard } from './pieces'
import { addDays, CALENDAR_WEEKS, longDay } from './plan'

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

interface Props {
  streak: TrainingSummary['streak']
  sessions: TrainingSession[]
  calendarStart: string
  today: string
  selected: string
  onSelect: (date: string) => void
}

// Weeks in a row meeting the target, how this week is going, and the last
// four weeks: a day there opens it in the day card (web/src/training/StreakCard.tsx).
// This week doesn't break the streak while it can still be met.
export function StreakCard({ streak, sessions, calendarStart, today, selected, onSelect }: Props) {
  const { weeks, currentWeek, totalDays } = streak
  const met = currentWeek.done >= currentWeek.target
  const trained = new Map(sessions.map((s) => [s.date, s]))
  const days = Array.from({ length: CALENDAR_WEEKS * 7 }, (_, i) => addDays(calendarStart, i))

  return (
    <TrCard>
      <Kicker>Racha</Kicker>
      <View style={styles.weeks} accessible accessibilityLabel={`${weeks} ${weeks === 1 ? 'semana' : 'semanas'} de racha`}>
        <Text font="displayBold" size={44} color={colors.textHeading} style={styles.big}>
          {weeks}
        </Text>
        <Text size={18} color={colors.textHeading}>
          {weeks === 1 ? 'semana' : 'semanas'}
        </Text>
      </View>
      <Text size={14}>
        Esta semana: {currentWeek.done} de {currentWeek.target} {currentWeek.target === 1 ? 'día' : 'días'}
        {met && ' ✓'}
      </Text>

      <View style={styles.calendar} accessibilityLabel={`Últimas ${CALENDAR_WEEKS} semanas`}>
        {WEEKDAYS.map((d, i) => (
          <View key={`w${i}`} style={styles.cell} importantForAccessibility="no-hide-descendants">
            <Text size={11.5} color={colors.textMuted} maxFontSizeMultiplier={TIGHT_TEXT_SCALE} style={styles.center}>
              {d}
            </Text>
          </View>
        ))}
        {days.map((date) => {
          const session = trained.get(date)
          const future = date > today
          const isSelected = date === selected
          return (
            <View key={date} style={styles.cell}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: future }}
                accessibilityLabel={`${longDay(date)}${session ? `: ${session.routineName ?? 'entrenaste'}` : ''}`}
                disabled={future}
                onPress={() => onSelect(date)}
                style={[styles.day, session && styles.on, date === today && styles.today, isSelected && styles.selected, future && styles.future]}
              >
                <Text font={session ? 'semibold' : 'regular'} size={13} color={session ? colors.onBrand : colors.text} maxFontSizeMultiplier={TIGHT_TEXT_SCALE}>
                  {Number(date.slice(8))}
                </Text>
              </Pressable>
            </View>
          )
        })}
      </View>
      <Muted>{totalDays === 1 ? '1 día entrenado en total' : `${totalDays} días entrenados en total`}</Muted>
    </TrCard>
  )
}

const styles = StyleSheet.create({
  weeks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 6 },
  big: { lineHeight: 48 },
  calendar: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'stretch', marginHorizontal: -3, marginVertical: 4 },
  // Seven to a row; the padding is the gap between days.
  cell: { width: `${100 / 7}%`, padding: 3 },
  center: { textAlign: 'center' },
  day: { aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  on: { backgroundColor: colors.accent, borderColor: colors.accent },
  today: { borderColor: colors.textHeading },
  selected: { outlineWidth: 2, outlineColor: colors.textHeading, outlineOffset: 2 },
  future: { opacity: 0.3 },
})
