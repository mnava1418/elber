import type { ReactNode } from 'react'
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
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

const styles = StyleSheet.create({
  card: { gap: 10 },
  kicker: { letterSpacing: 0.75 },
})
