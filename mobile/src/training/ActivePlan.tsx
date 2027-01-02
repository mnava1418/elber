import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, StyleSheet, View } from 'react-native'
import { Button, Text } from '../components'
import { brand, colors } from '../theme'
import type { PlanDraft } from './api'
import { PlanEditor } from './PlanEditor'
import { Actions, Kicker, Muted, Title, TrCard } from './pieces'
import { countsFrom, daysBetween, plannedEndOf, shortDate, type TrainingPlan } from './plan'
import { RoutineList } from './RoutineList'

interface Props {
  plan: TrainingPlan | null
  // With a plan ready to start, the empty state points at it, not at the chat.
  hasReadyPlan: boolean
  today: string
  nextRoutineId: string | null
  busy: boolean
  onRestart: (planId: string) => Promise<boolean>
  onClose: (planId: string) => void
  onSave: (planId: string, draft: PlanDraft) => Promise<boolean>
}

// The active plan, and the only place where it is restarted or closed: Elber can't
// (web/src/training/ActivePlan.tsx).
export function ActivePlan({ plan, hasReadyPlan, today, nextRoutineId, busy, onRestart, onClose, onSave }: Props) {
  const [editing, setEditing] = useState(false)

  if (!plan && hasReadyPlan) return null
  if (!plan) {
    return (
      <TrCard>
        <Kicker>Plan</Kicker>
        <Title>No tienes un plan activo</Title>
        <Muted>Platícale a Elber tus objetivos y te arma uno.</Muted>
        <View style={styles.actions}>
          <Button title="Ir al chat" variant="ghost" onPress={() => router.push('/chat')} />
        </View>
      </TrCard>
    )
  }

  const confirmRestart = (p: TrainingPlan) =>
    Alert.alert(
      '¿Reiniciar el plan?',
      'Volverá hoy a la semana 1 y a su primera rutina. Tus pesos, los días que ya entrenaste y tu racha se quedan igual.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sí, reiniciar plan', onPress: () => void onRestart(p.id) },
      ],
    )

  const confirmClose = (p: TrainingPlan) =>
    Alert.alert('¿Cerrar el plan?', 'Se cerrará hoy y pasará a tu historial. Después puedes iniciar otro plan que te arme Elber.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sí, cerrar plan', style: 'destructive', onPress: () => onClose(p.id) },
    ])

  // The week it is in; past its duration it keeps counting until it is closed.
  const week = Math.floor(daysBetween(countsFrom(plan), today) / 7) + 1
  return (
    <TrCard>
      <Kicker>Plan activo</Kicker>
      <Title>{plan.name}</Title>
      <Muted>
        Semana {Math.max(week, 1)} de {plan.durationWeeks} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana ·{' '}
        {shortDate(countsFrom(plan))} – {shortDate(plannedEndOf(plan))}
      </Muted>
      {week > plan.durationWeeks && (
        <Text size={14} color={brand.orange}>
          Ya pasaron las {plan.durationWeeks} semanas del plan. Reinícialo para hacerlo de nuevo o ciérralo cuando quieras empezar otro.
        </Text>
      )}
      {plan.goal ? <Text size={15}>{plan.goal}</Text> : null}
      <RoutineList routines={plan.routines} highlight={nextRoutineId} />
      {plan.notes ? (
        <Text size={14} color={colors.textMuted}>
          {plan.notes}
        </Text>
      ) : null}
      <Actions>
        <Button title="Editar plan" variant="ghost" disabled={busy} onPress={() => setEditing(true)} />
        <Button title="Reiniciar plan" variant="ghost" disabled={busy} onPress={() => confirmRestart(plan)} />
        <Button title="Cerrar plan" variant="ghost" disabled={busy} onPress={() => confirmClose(plan)} />
      </Actions>
      {editing && <PlanEditor title="Editar plan" plan={plan} busy={busy} onSave={(draft) => onSave(plan.id, draft)} onClose={() => setEditing(false)} />}
    </TrCard>
  )
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row' },
})
