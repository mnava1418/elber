// Copy of web/src/skills/api.ts: change both together.
import { apiGetAuth, apiPatchAuth } from '../lib/api'

// Contract of the backend's skills API (/skills): the skills this user can
// turn on and off. Name and description come from the backend, so a new skill
// shows up here on its own.
export interface SkillSwitch {
  id: string
  name: string
  description: string
  enabled: boolean
}

export const listSkills = async () => (await apiGetAuth<{ skills: SkillSwitch[] }>('/skills')).skills

export const setSkillEnabled = (id: string, enabled: boolean) =>
  apiPatchAuth<SkillSwitch>(`/skills/${encodeURIComponent(id)}`, { enabled })
