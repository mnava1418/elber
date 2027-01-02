import { StyleSheet, Switch, View } from 'react-native'
import { Card, LoadError, Screen, Text } from '../../../../components'
import SectionHeader from '../../../../components/SectionHeader'
import SkillBadge from '../../../../skills/SkillBadge'
import { useSkills } from '../../../../skills/useSkills'
import { colors } from '../../../../theme'

// What Elber can do for this user, each skill with its switch
// (web/src/pages/Skills.tsx).
export default function Skills() {
  const { skills, loading, error, retry, saving, toggle } = useSkills()

  return (
    <Screen contentStyle={styles.content}>
      <SectionHeader title="Skills" parent="/ajustes" />
      <Text size={16}>Elige qué puede hacer Elber. Apagar un skill no borra tus datos.</Text>

      {error && <LoadError message={error} onRetry={retry} retrying={loading} />}
      {!skills && !error && <Text size={15}>Cargando…</Text>}

      {skills?.map((skill) => {
        const busy = saving.includes(skill.id)
        return (
          <Card key={skill.id} style={styles.card}>
            <View style={styles.top}>
              <SkillBadge id={skill.id} enabled={skill.enabled} />
              <Text font="display" size={19} color={colors.textHeading} style={styles.name}>
                {skill.name}
              </Text>
              <Switch
                accessibilityLabel={skill.name}
                accessibilityHint={skill.description}
                // While saving it stays where the user left it, and goes back if it fails.
                value={busy ? !skill.enabled : skill.enabled}
                disabled={busy}
                onValueChange={() => void toggle(skill)}
                trackColor={{ true: colors.accent, false: colors.border }}
                ios_backgroundColor={colors.well}
                thumbColor={colors.textHeading}
                style={styles.toggle}
              />
            </View>
            <Text size={15}>{skill.description}</Text>
          </Card>
        )
      })}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 32 },
  card: { gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { flex: 1 },
  // iOS's own switch aligns itself to the top.
  toggle: { alignSelf: 'center' },
})
