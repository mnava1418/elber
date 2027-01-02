// Copy of web/src/chat/skills/training/index.tsx: change both together.
import type { PlanCardData } from '../../../training/plan'
import type { SkillUi, ToolUi } from '../../skill'
import { DumbbellIcon } from './icons'
import { TrainingPlanCard } from './TrainingPlanCard'

// The coach's reads are one idea for the user: Elber looked at their training.
const read = () => 'revisó tu entrenamiento'

const getPlans: ToolUi = { icon: DumbbellIcon, label: 'Revisando tus planes', done: read }

export const training: SkillUi = {
  badge: { id: 'training', icon: DumbbellIcon, color: 'mint' },
  tools: {
    get_coaching_guide: { icon: DumbbellIcon, label: 'Repasando cómo entrenarte', done: read },
    get_training_profile: { icon: DumbbellIcon, label: 'Revisando tu perfil de entrenamiento', done: read },
    get_plans: getPlans,
    // Its old name, in conversations saved before it changed.
    get_active_plan: getPlans,
    get_training_progress: { icon: DumbbellIcon, label: 'Revisando tu progreso', done: read },
    update_training_profile: { icon: DumbbellIcon, label: 'Actualizando tu perfil de entrenamiento', done: () => 'actualizó tu perfil de entrenamiento' },
    create_plan: { icon: DumbbellIcon, label: 'Guardando tu plan', done: () => 'guardó tu plan' },
    update_plan: { icon: DumbbellIcon, label: 'Actualizando tu plan', done: () => 'actualizó tu plan' },
  },
  widgets: {
    training_plan: (data) => <TrainingPlanCard plan={data as PlanCardData} />,
  },
}
