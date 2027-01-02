import { Fragment } from 'react'
import { View, StyleSheet } from 'react-native'
import type { Widget } from '../lib/socket'
import { SKILLS } from './skills'

const CARDS = new Map(SKILLS.flatMap(({ widgets = {} }) => Object.entries(widgets)))

// What the tools show next to Elber's answer (web/src/chat/Widgets.tsx): each
// skill draws its own. A type this version of the app doesn't know (a newer
// backend) is left out.
export function Widgets({ widgets }: { widgets: Widget[] }) {
  return (
    <View style={styles.widgets}>
      {widgets.map(({ type, data }, i) => (
        <Fragment key={i}>{CARDS.get(type)?.(data)}</Fragment>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  widgets: { gap: 10 },
})
