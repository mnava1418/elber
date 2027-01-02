import { useState } from 'react'
import { RefreshControl, StyleSheet } from 'react-native'
import { LoadError, Screen } from '../../../../components'
import SectionHeader from '../../../../components/SectionHeader'
import { useReloadOnReturn } from '../../../../inicio/useReloadOnReturn'
import { colors } from '../../../../theme'
import { ActivePlan } from '../../../../training/ActivePlan'
import { DayCard } from '../../../../training/DayCard'
import { MeasurementsCard } from '../../../../training/MeasurementsCard'
import { Muted } from '../../../../training/pieces'
import { PlanHistory } from '../../../../training/PlanHistory'
import { ProfileCard } from '../../../../training/ProfileCard'
import { ProgressCard } from '../../../../training/ProgressCard'
import { ReadyPlanCard } from '../../../../training/ReadyPlanCard'
import { StreakCard } from '../../../../training/StreakCard'
import { useTraining } from '../../../../training/useTraining'

// The training screen (web/src/pages/Training.tsx): the day, the streak, the
// plans, the progress, the measurements, the profile and the history.
export default function Training() {
  const t = useTraining()
  const { loaded, error, refreshing, refresh, reload, busy } = t
  // Elber may change the plan in the chat: coming back shows the latest.
  // `reload` is stable: a new function each render would re-run the focus effect.
  const markLoaded = useReloadOnReturn(reload)
  // The day the day card shows; null is today, whichever day that is.
  const [picked, setPicked] = useState<string | null>(null)

  const refreshAll = () => {
    markLoaded()
    void refresh()
  }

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
        {/* Keyed by the day and its session: after marking or unmarking it
            starts over with the new suggestion. */}
        <DayCard
          key={`${selected}-${session?.routineId ?? session?.date ?? 'none'}-${page.summary.nextRoutine?.id ?? ''}`}
          date={selected}
          today={today}
          session={session}
          plan={active}
          nextRoutine={page.summary.nextRoutine}
          busy={busy}
          onMark={t.mark}
          onUnmark={t.unmark}
          onBackToToday={() => setPicked(null)}
        />
        <StreakCard
          streak={page.summary.streak}
          sessions={page.sessions}
          calendarStart={calendarStart}
          today={today}
          selected={selected}
          onSelect={(date) => setPicked(date === today ? null : date)}
        />
        {page.readyPlan && (
          <ReadyPlanCard
            plan={page.readyPlan}
            active={active}
            busy={busy}
            onStart={t.startReadyPlan}
            onSave={t.saveReadyPlan}
            onDiscard={t.discardReadyPlan}
          />
        )}
        <ActivePlan
          plan={active}
          hasReadyPlan={page.readyPlan !== null}
          today={today}
          nextRoutineId={page.summary.nextRoutine?.id ?? null}
          busy={busy}
          onRestart={t.restart}
          onClose={t.close}
          onSave={t.savePlan}
        />
        <ProgressCard progress={page.progress} />
        <MeasurementsCard
          measurements={page.progress.measurements}
          due={page.summary.measurementDue}
          today={today}
          busy={busy}
          onAdd={t.addMeasurement}
          onDelete={t.deleteMeasurement}
        />
        <ProfileCard profile={page.profile} busy={busy} onSave={t.saveProfile} />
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
          onRefresh={refreshAll}
          tintColor={colors.accent}
          colors={[colors.accent]}
          progressBackgroundColor={colors.surface}
        />
      }
    >
      <SectionHeader title="Entrenamiento" />
      {error && <LoadError message={error} onRetry={refreshAll} retrying={refreshing} />}
      {content()}
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 32 },
})
