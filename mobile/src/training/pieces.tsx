import type { ReactNode } from 'react'
import { Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { Card, Text } from '../components'
import { colors } from '../theme'

// The pieces every training card shares (.tr-card, .tr-kicker, .tr-muted...
// in web/src/styles/Training.css).

export function TrCard({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <Card style={[styles.card, style]}>{children}</Card>
}

export function Kicker({ children }: { children: string }) {
  return (
    <Text font="semibold" size={12.5} color={colors.accent} style={styles.kicker} accessibilityRole="header">
      {children.toUpperCase()}
    </Text>
  )
}

export function Title({ children }: { children: ReactNode }) {
  return (
    <Text font="display" size={22} color={colors.textHeading}>
      {children}
    </Text>
  )
}

export function Muted({ children }: { children: ReactNode }) {
  return (
    <Text size={14} color={colors.textMuted}>
      {children}
    </Text>
  )
}

// The card's buttons, at its end (.tr-plan-foot, .tr-card-actions).
export function Actions({ children }: { children: ReactNode }) {
  return <View style={styles.actions}>{children}</View>
}

// Pick one, as pills (.tr-choice): the routine done, the level, the place.
// `scroll`: in one row that scrolls sideways, for long lists (the exercises).
export function Choices<T extends string>({ label, options, value, onChange, scroll = false }: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  scroll?: boolean
}) {
  const pills = options.map((o) => {
    const on = o.value === value
    return (
      <Pressable
        key={o.value}
        accessibilityRole="radio"
        accessibilityState={{ checked: on }}
        onPress={() => onChange(o.value)}
        style={[styles.choice, on && styles.choiceOn]}
      >
        <Text size={14} color={on ? colors.textHeading : colors.text}>
          {o.label}
        </Text>
      </Pressable>
    )
  })
  return (
    <View style={styles.choicesWrap}>
      <Text font="semibold" size={13} color={colors.textHeading}>
        {label}
      </Text>
      {scroll ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.choices}
          accessibilityRole="radiogroup"
          accessibilityLabel={label}
        >
          {pills}
        </ScrollView>
      ) : (
        <View style={[styles.choices, styles.wrap]} accessibilityRole="radiogroup" accessibilityLabel={label}>
          {pills}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  kicker: { letterSpacing: 0.75 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, paddingTop: 6 },
  choicesWrap: { gap: 8 },
  choices: { flexDirection: 'row', gap: 8 },
  wrap: { flexWrap: 'wrap' },
  choice: { paddingVertical: 7, paddingHorizontal: 13, borderRadius: 999, borderWidth: 1, borderColor: colors.border },
  choiceOn: { borderColor: colors.accent, backgroundColor: colors.accentBg },
})
