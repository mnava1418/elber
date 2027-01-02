import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../components'
import type { PlanDraft } from './api'
import { PlanEditor } from './PlanEditor'
import { RoutineList } from './RoutineList'
import { countsFrom, daysBetween, plannedEndOf, shortDate, type TrainingPlan } from './plan'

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

// The active plan, and the only place where it is restarted or closed (Elber can't).
export function ActivePlan({ plan, hasReadyPlan, today, nextRoutineId, busy, onRestart, onClose, onSave }: Props) {
  const [confirming, setConfirming] = useState<'restart' | 'close' | null>(null)
  const [editing, setEditing] = useState(false)

  if (!plan && hasReadyPlan) return null
  if (!plan) {
    return (
      <Card className="tr-card tr-empty">
        <span className="tr-kicker">Plan</span>
        <p className="tr-empty-title">No tienes un plan activo</p>
        <p className="tr-muted">Platícale a Elber tus objetivos y te arma uno.</p>
        <Button as={Link} to="/chat" variant="ghost" className="tr-btn-sm">
          Ir al chat
        </Button>
      </Card>
    )
  }

  if (editing) {
    return (
      <Card className="tr-card tr-plan">
        <span className="tr-kicker">Editar plan</span>
        <PlanEditor plan={plan} busy={busy} onSave={(draft) => onSave(plan.id, draft)} onCancel={() => setEditing(false)} />
      </Card>
    )
  }

  // The week it is in; past its duration it keeps counting until it is closed.
  const week = Math.floor(daysBetween(countsFrom(plan), today) / 7) + 1
  return (
    <Card className="tr-card tr-plan">
      <span className="tr-kicker">Plan activo</span>
      <p className="tr-plan-name">{plan.name}</p>
      <p className="tr-muted">
        Semana {Math.max(week, 1)} de {plan.durationWeeks} · {plan.daysPerWeek} {plan.daysPerWeek === 1 ? 'día' : 'días'} por semana ·{' '}
        {shortDate(countsFrom(plan))} – {shortDate(plannedEndOf(plan))}
      </p>
      {week > plan.durationWeeks && <p className="tr-note">Ya pasaron las {plan.durationWeeks} semanas del plan. Reinícialo para hacerlo de nuevo o ciérralo cuando quieras empezar otro.</p>}
      {plan.goal && <p className="tr-plan-goal">{plan.goal}</p>}

      <RoutineList routines={plan.routines} highlight={nextRoutineId} />
      {plan.notes && <p className="tr-plan-notes">{plan.notes}</p>}

      <footer className="tr-plan-foot">
        {confirming === 'restart' ? (
          <div className="tr-confirm" role="alertdialog" aria-label="Reiniciar plan">
            <p>Volverá hoy a la semana 1 y a su primera rutina. Tus pesos, los días que ya entrenaste y tu racha se quedan igual.</p>
            <div className="tr-confirm-actions">
              <Button variant="ghost" className="tr-btn-sm" disabled={busy} onClick={() => setConfirming(null)}>
                Cancelar
              </Button>
              <Button
                className="tr-btn-sm"
                disabled={busy}
                // The plan stays on screen, unlike when it is closed: the question has to go.
                onClick={async () => {
                  if (await onRestart(plan.id)) setConfirming(null)
                }}
              >
                Sí, reiniciar plan
              </Button>
            </div>
          </div>
        ) : confirming === 'close' ? (
          <div className="tr-confirm" role="alertdialog" aria-label="Cerrar plan">
            <p>Se cerrará hoy y pasará a tu historial. Después puedes iniciar otro plan que te arme Elber.</p>
            <div className="tr-confirm-actions">
              <Button variant="ghost" className="tr-btn-sm" disabled={busy} onClick={() => setConfirming(null)}>
                Cancelar
              </Button>
              <Button className="tr-btn-sm" disabled={busy} onClick={() => onClose(plan.id)}>
                Sí, cerrar plan
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Button variant="ghost" className="tr-btn-sm" onClick={() => setEditing(true)}>
              Editar plan
            </Button>
            <Button variant="ghost" className="tr-btn-sm" onClick={() => setConfirming('restart')}>
              Reiniciar plan
            </Button>
            <Button variant="ghost" className="tr-btn-sm" onClick={() => setConfirming('close')}>
              Cerrar plan
            </Button>
          </>
        )}
      </footer>
    </Card>
  )
}
