import { View, StyleSheet } from 'react-native'
import type { Widget } from '../../lib/socket'
import type { PlanCardData } from '../../training/plan'
import { IssueCard } from './IssueCard'
import type { CreatedIssue } from './issue'
import { TrainingPlanCard } from './TrainingPlanCard'
import { WeatherCard } from './WeatherCard'
import type { WeatherReport } from './weather'

// What the tools show next to Elber's answer (web/src/chat/widgets/Widgets.tsx).
// A type this version of the app doesn't know (a newer backend) is left out.
function WidgetView({ widget }: { widget: Widget }) {
  switch (widget.type) {
    case 'weather':
      return <WeatherCard report={widget.data as WeatherReport} />
    case 'issue':
      return <IssueCard issue={widget.data as CreatedIssue} />
    case 'training_plan':
      return <TrainingPlanCard plan={widget.data as PlanCardData} />
    default:
      return null
  }
}

export function Widgets({ widgets }: { widgets: Widget[] }) {
  return (
    <View style={styles.widgets}>
      {widgets.map((widget, i) => (
        <WidgetView key={i} widget={widget} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  widgets: { gap: 10 },
})
