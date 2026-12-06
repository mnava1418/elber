import { useState } from 'react'
import { Alert, StyleSheet } from 'react-native'
import { Button, Text } from '../components'
import { colors } from '../theme'
import type { PlanDraft } from './api'
import { PlanEditor } from './PlanEditor'
import { Actions, Kicker, Muted, Title, TrCard } from './pieces'
import { shortDate, type ReadyPlan, type TrainingPlan } from './plan'
import { RoutineList } from './RoutineList'

interface Props {
  plan: ReadyPlan
  // The plan under way, which starting this one closes.
  active: TrainingPlan | null
  busy: boolean
  onStart: (closeActive: boolean) => Promise<boolean>
  onSave: (draft: PlanDraft) => Promise<boolean>
  onDiscard: () => Promise<boolean>
}

// The plan Elber prepared (web/src/training/ReadyPlanCard.tsx). It waits here
// until the user starts it, the day they begin: Elber can't start it.
export function ReadyPlanCard({ plan, active, busy, onStart, onSave, onDiscard }: Props) {
  const [editing, setEditing] = useState(false)

  const confirmStart = () =>
    Alert.alert(
      '¿Iniciar el plan?',
      active ? `Se cerrará «${active.name}» hoy y pasará a tu historial. «${plan.name}» empieza hoy.` : `«${plan.name}» empieza hoy.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: active ? 'Sí, cerrar e iniciar' : 'Sí, iniciar hoy', onPress: () => void onStart(active !== null) },
      ],
    )

  const confirmDiscard = () =>
    Alert.alert('¿Descartar el plan?', 'Se borrará este plan. Si después lo quieres, pídele a Elber uno nuevo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sí, descartar', style: 'destructive', onPress: () => void onDiscard() },
    ])

  return (
    <TrCard style={styles.ready}>
      <Kicker>Plan listo para iniciar</Kicker>
      <Title>{plan.name}</Title>
      <Muted>
        {plan.durationWeeks === 1 ? '1 semana' : `${plan.durationWeeks} semanas`} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana ·
        lo armó Elber el {shortDate(plan.preparedOn)}
      </Muted>
      {plan.goal ? <Text size={15}>{plan.goal}</Text> : null}
      <RoutineList routines={plan.routines} />
      {plan.notes ? (
        <Text size={14} color={colors.textMuted}>
          {plan.notes}
        </Text>
      ) : null}
      <Actions>
        <Button title="Descartar" variant="ghost" disabled={busy} onPress={confirmDiscard} />
        <Button title="Editar" variant="ghost" disabled={busy} onPress={() => setEditing(true)} />
        <Button title="Iniciar plan" loading={busy} onPress={confirmStart} />
      </Actions>
      {editing && <PlanEditor title="Editar plan listo" plan={plan} busy={busy} onSave={onSave} onClose={() => setEditing(false)} />}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  ready: { borderColor: colors.accent },
})
