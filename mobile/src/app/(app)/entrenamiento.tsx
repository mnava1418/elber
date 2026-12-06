import { useState } from 'react'
import { RefreshControl, StyleSheet } from 'react-native'
import { Screen, Text } from '../../components'
import SectionHeader from '../../components/SectionHeader'
import { useReloadOnReturn } from '../../inicio/useReloadOnReturn'
import { colors } from '../../theme'
import { ActivePlan } from '../../training/ActivePlan'
import { DayCard } from '../../training/DayCard'
import { Muted } from '../../training/pieces'
import { PlanHistory } from '../../training/PlanHistory'
import { ProfileCard } from '../../training/ProfileCard'
import { ReadyPlanCard } from '../../training/ReadyPlanCard'
import { StreakCard } from '../../training/StreakCard'
import { useTraining } from '../../training/useTraining'

// The training screen (web/src/pages/Training.tsx): the day, the streak, the
// plans, the profile and the history. Read only for now: the actions arrive
// in phase 11 and the progress charts in phase 12.
export default function Training() {
  const { loaded, error, refreshing, refresh, reload } = useTraining()
  // Elber may change the plan in the chat: coming back shows the latest.
  // `reload` is stable: a new function each render would re-run the focus effect.
  const markLoaded = useReloadOnReturn(reload)
  // The day the day card shows; null is today, whichever day that is.
  const [picked, setPicked] = useState<string | null>(null)

  const content = () => {
    if (!loaded) return error ? null : <Muted>Cargando…</Muted>
    const { today, calendarStart, page } = loaded
    // A day picked before midnight may now be outside the calendar.
    const selected = picked && picked >= calendarStart && picked <= today ? picked : today
    const active = page.plans.find((plan) => plan.status === 'active') ?? null
    const closed = page.plans.filter((plan) => plan.status === 'closed')
    const session = page.sessions.find((s) => s.date === selected) ?? null
    return (
      <>
        <DayCard date={selected} today={today} session={session} nextRoutine={page.summary.nextRoutine} onBackToToday={() => setPicked(null)} />
        <StreakCard
          streak={page.summary.streak}
          sessions={page.sessions}
          calendarStart={calendarStart}
          today={today}
          selected={selected}
          onSelect={(date) => setPicked(date === today ? null : date)}
        />
        {page.readyPlan && <ReadyPlanCard plan={page.readyPlan} />}
        <ActivePlan plan={active} hasReadyPlan={page.readyPlan !== null} today={today} nextRoutineId={page.summary.nextRoutine?.id ?? null} />
        <ProfileCard profile={page.profile} />
        <PlanHistory plans={closed} />
      </>
    )
  }

  return (
    <Screen
      contentStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            markLoaded()
            void refresh()
          }}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.surface}
        />
      }
    >
      <SectionHeader title="Entrenamiento" />
      {error && (
        <Text size={15} color={colors.diary} accessibilityRole="alert">
          {error}
        </Text>
      )}
      {content()}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 32 },
})
