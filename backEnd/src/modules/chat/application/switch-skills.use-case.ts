import { SkillNotFoundError, type SkillSettings } from '../domain/skill-settings.js'
import type { Skill, SkillInfo } from '../domain/skill.js'

export interface SkillSwitch extends SkillInfo {
    enabled: boolean
}

// The Skills screen: the skills a user can turn on and off. Turning one off
// only hides it from Elber: its data stays as it is.
class SwitchSkillsUseCase {
    constructor(private readonly skills: Skill[], private readonly settings: SkillSettings) {}

    async list(uid: string): Promise<SkillSwitch[]> {
        const disabled = await this.settings.disabled(uid)
        return this.switchable(uid).map((info) => ({...info, enabled: !disabled.includes(info.id)}))
    }

    async setEnabled({uid, skillId, enabled}: {uid: string, skillId: string, enabled: boolean}): Promise<SkillSwitch> {
        const info = this.switchable(uid).find(({id}) => id === skillId)
        if (!info) throw new SkillNotFoundError()
        await this.settings.setEnabled(uid, skillId, enabled)
        return {...info, enabled}
    }

    private switchable(uid: string): SkillInfo[] {
        return this.skills
            .filter((skill) => skill.availableTo?.(uid) ?? true)
            .flatMap(({info}) => info ?? [])
    }
}

export default SwitchSkillsUseCase
