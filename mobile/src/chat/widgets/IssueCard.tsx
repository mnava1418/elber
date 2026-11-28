import { Linking, Pressable, StyleSheet, View } from 'react-native'
import { Text } from '../../components'
import { BugIcon } from '../../components/icons'
import { brand, chatColors } from '../../theme'
import type { CreatedIssue } from './issue'

// The web's issue card (web/src/chat/widgets/IssueCard.tsx).
export function IssueCard({ issue }: { issue: CreatedIssue }) {
  return (
    <View style={styles.card} accessibilityLabel={`Issue #${issue.number}`}>
      <View style={styles.head}>
        <BugIcon size={16} color={brand.cyan} />
        <Text size={12.5} color={chatColors.muted} style={styles.kicker}>
          BUG REPORTADO
        </Text>
        <Text size={12.5} font="mono" color={chatColors.ink} style={styles.number}>
          #{issue.number}
        </Text>
      </View>
      <Text font="display" size={16} color={chatColors.inkStrong}>
        {issue.title}
      </Text>
      <View style={styles.foot}>
        <View style={styles.labels} accessibilityLabel="Etiquetas">
          {issue.labels.map((label) => (
            <Text key={label} size={12} color={chatColors.ink} style={styles.label}>
              {label}
            </Text>
          ))}
        </View>
        {/* Opens the system browser: the chat keeps its place. */}
        <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(issue.url)} hitSlop={8}>
          <Text size={13.5} font="semibold" color={brand.cyan}>
            Ver en GitHub
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 10, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1, borderColor: chatColors.line, backgroundColor: chatColors.glass },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kicker: { letterSpacing: 0.6 },
  number: { marginLeft: 'auto' },
  foot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  labels: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flexShrink: 1 },
  label: { paddingVertical: 2, paddingHorizontal: 9, borderRadius: 999, borderWidth: 1, borderColor: chatColors.line, overflow: 'hidden' },
})
