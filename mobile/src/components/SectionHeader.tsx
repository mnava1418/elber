import { router, type Href } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'
import { colors } from '../theme'
import { BackIcon } from './icons'
import Text from './Text'

// The top bar of a section's screen: back (the swipe and Android's back button
// do the same) and the section's name. `parent` is where back goes when nothing
// is under the screen.
export default function SectionHeader({ title, parent = '/inicio' }: { title: string; parent?: Href }) {
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Volver"
        hitSlop={10}
        onPress={() => (router.canGoBack() ? router.back() : router.replace(parent))}
        style={styles.back}
      >
        <BackIcon color={colors.textHeading} />
      </Pressable>
      <Text font="display" size={18} color={colors.textHeading} accessibilityRole="header">
        {title}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', marginLeft: -6 },
})
