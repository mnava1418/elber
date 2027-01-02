import { StyleSheet, View } from 'react-native'
import { Path } from 'react-native-svg'
import { SKILLS } from '../chat/skills'
import { icon } from '../components/icons'
import { brand, colors } from '../theme'

// For a skill this version of the app doesn't know yet.
const SparkIcon = icon(24, <Path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z" />)

// The icon of a skill on the Skills screen, in its color, or gray while it is
// off (web/src/skills/SkillBadge.tsx). Only decoration: the name and the
// switch already say it all.
export default function SkillBadge({ id, enabled }: { id: string; enabled: boolean }) {
  const badge = SKILLS.find((skill) => skill.badge?.id === id)?.badge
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
