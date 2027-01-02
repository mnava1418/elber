import type { Skill, SkillInfo } from './skill.js'

// Port: the skills each user turned off. The ones turned off are what is
// stored, so a new skill starts on.
export interface SkillSettings {
    disabled(uid: string): Promise<string[]>
    setEnabled(uid: string, skillId: string, enabled: boolean): Promise<void>
}

// A section's skills, as one user has them.
export interface UserSkills {
    on: Skill[]
    off: SkillInfo[]
}

// Those that don't exist for the user are in neither list.
export const skillsOf = (uid: string, skills: Skill[], disabled: string[]): UserSkills => {
    const available = skills.filter((skill) => skill.availableTo?.(uid) ?? true)
    const isOff = ({info}: Skill) => info !== undefined && disabled.includes(info.id)
    return {
        on: available.filter((skill) => !isOff(skill)),
        off: available.filter(isOff).flatMap(({info}) => info ?? []),
    }
}

// The skills of a section as a user has them now. It only reads the switches
// if one of them has one: the diary's don't, and this runs on every answer.
export const currentSkills = async (uid: string, skills: Skill[], settings: SkillSettings): Promise<UserSkills> => {
    const switchable = skills.some(({info}) => info !== undefined)
    return skillsOf(uid, skills, switchable ? await settings.disabled(uid) : [])
}

// The user has no skill with that id, or it has no switch.
export class SkillNotFoundError extends Error {
    constructor() {
        super('Skill not found')
        this.name = 'SkillNotFoundError'
    }
}
