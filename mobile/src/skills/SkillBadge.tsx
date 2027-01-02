import { StyleSheet, View } from 'react-native'
import { SKILLS } from '../chat/skills'
import { SparkIcon } from '../components/icons'
import { brand, colors } from '../theme'

// The icon of a skill on the Skills screen, in its color, or gray while it is
// off (web/src/skills/SkillBadge.tsx). Only decoration: the name and the
// switch already say it all.
export default function SkillBadge({ id, enabled }: { id: string; enabled: boolean }) {
  const badge = SKILLS.find((skill) => skill.badge?.id === id)?.badge
  // The spark is for a skill this version of the app doesn't know yet.
  const Icon = badge?.icon ?? SparkIcon
  const color = enabled ? brand[badge?.color ?? 'cyan'] : colors.textMuted

  return (
    <View style={[styles.badge, !enabled && styles.off]} accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[StyleSheet.absoluteFill, styles.tint, { backgroundColor: color }]} />
      <Icon size={24} color={color} />
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { width: 46, height: 46, borderRadius: 14, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  tint: { opacity: 0.15 },
  off: { opacity: 0.6 },
})
