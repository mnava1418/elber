import type { SkillSettings } from '../../../src/modules/chat/domain/skill-settings.js'

export class InMemorySkillSettings implements SkillSettings {
    private readonly off = new Map<string, Set<string>>()

    async disabled(uid: string): Promise<string[]> {
        return [...this.off.get(uid) ?? []]
    }

    async setEnabled(uid: string, skillId: string, enabled: boolean): Promise<void> {
        const off = this.off.get(uid) ?? new Set<string>()
        if (enabled) off.delete(skillId)
        else off.add(skillId)
        this.off.set(uid, off)
    }
}
