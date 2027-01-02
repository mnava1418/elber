import { FieldValue, type Firestore } from 'firebase-admin/firestore'
import type { SkillSettings } from '../domain/skill-settings.js'

// Adapter: the skills a user turned off, in Firestore:
//   users/{uid}/settings/skills    disabled (ids)
class FirestoreSkillSettings implements SkillSettings {
    constructor(private readonly db: Firestore) {}

    async disabled(uid: string): Promise<string[]> {
        const snapshot = await this.document(uid).get()
        return (snapshot.get('disabled') as string[] | undefined) ?? []
    }

    async setEnabled(uid: string, skillId: string, enabled: boolean): Promise<void> {
        // Only touches this id, so two switches changed at once don't undo
        // each other.
        const disabled = enabled ? FieldValue.arrayRemove(skillId) : FieldValue.arrayUnion(skillId)
        await this.document(uid).set({disabled}, {merge: true})
    }

    private document(uid: string) {
        return this.db.collection('users').doc(uid).collection('settings').doc('skills')
    }
}

export default FirestoreSkillSettings
