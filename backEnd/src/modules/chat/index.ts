import type { Router } from 'express'
import type { Server } from 'socket.io'
import env from '../../config/env.js'
import { createFirebaseTokenVerifier } from '../../shared/auth/token-verifier.js'
import { journalDay } from '../../shared/dates/journal-day.js'
import { firebaseAuth, firestore } from '../../shared/firebase/firebase-admin.js'
import { buildRequireAuth } from '../../shared/http/middlewares/auth.middleware.js'
import SwitchSkillsUseCase from './application/switch-skills.use-case.js'
import { DIARY_SYSTEM_PROMPT } from './infrastructure/diary-system-prompt.js'
import { ELBER_SYSTEM_PROMPT } from './infrastructure/elber-system-prompt.js'
import FirestoreSkillSettings from './infrastructure/firestore-skill-settings.js'
import buildSkillsRoutes from './presentation/skills.routes.js'
import createSection, { type Section } from './section.js'
import createBugsSkill from './skills/bugs/index.js'
import createJournalSkill from './skills/journal/index.js'
import createMemorySkills from './skills/memory/index.js'
import createTrainingSkill, { type TrainingCoach } from './skills/training/index.js'
import createWeatherSkill from './skills/weather/index.js'

// Public entry point of the chat module: only app.ts imports it. The chat
// decides its own sections and which skills each one gets: they are plugins
// of the chat, not modules, so the rest of the app never sees them.
export interface ChatModule {
    chat: Section
    diary: Section
    // The Skills screen: each user's skills and their switches.
    skills: {router: Router}
}

interface ChatModuleDeps {
    io: Server
    // The training data, owned by the training module. app.ts plugs it in:
    // modules never import each other.
    training: TrainingCoach
}

const createChatModule = ({io, training}: ChatModuleDeps): ChatModule => {
    const memory = createMemorySkills()
    const skillSettings = new FirestoreSkillSettings(firestore)
    const chatSkills = [createWeatherSkill(), memory.skill, createBugsSkill(), createTrainingSkill(training)]

    const chat = createSection({io, skillSettings, section: {
        namespace: '/chat',
        collection: 'conversations',
        systemPrompt: ELBER_SYSTEM_PROMPT,
        skills: chatSkills,
        webTools: true,
        toolSearch: true,
    }})

    // The diary only has its own tools and the profile: the chat can't reach
    // its conversations, and it can't reach the chat's notes or the web.
    const diary = createSection({io, skillSettings, section: {
        namespace: '/diary',
        collection: 'diary',
        systemPrompt: DIARY_SYSTEM_PROMPT,
        skills: [createJournalSkill(), memory.profile],
        webTools: false,
        toolSearch: false,
        canUse: (uid) => uid === env.MEMORY_OWNER_UID,
        daily: (now) => {
            const {date, title} = journalDay(now)
            return {id: date, title: title.charAt(0).toUpperCase() + title.slice(1)}
        },
    }})

    const skills = {
        router: buildSkillsRoutes(
            buildRequireAuth(createFirebaseTokenVerifier(firebaseAuth)),
            new SwitchSkillsUseCase(chatSkills, skillSettings),
        ),
    }

    return {chat, diary, skills}
}

export default createChatModule
