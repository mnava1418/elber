import env from '../../../../config/env.js'
import { readPrompt } from '../../../../shared/prompts/read-prompt.js'
import type { Skill } from '../../domain/skill.js'
import ReportBugUseCase from './application/report-bug.use-case.js'
import GitHubIssueTracker from './infrastructure/github-issue-tracker.js'
import { buildReportBugTool } from './presentation/bugs.skill.js'

// Public entry point of the bugs skill (only the chat's index.ts imports it):
// the owner tells Elber about a bug in Elber and it files it as an issue in
// the repository.
const createBugsSkill = (): Skill => {
    // To file bugs somewhere else, swap this adapter for another IssueTracker.
    const reportBug = new ReportBugUseCase(new GitHubIssueTracker(env.GITHUB_TOKEN, env.GITHUB_REPO), env.MEMORY_OWNER_UID)

    return {
        info: {
            id: 'bugs',
            name: 'Bugs',
            description: 'Reporta los errores de Elber como issues en GitHub, después de enseñarte el borrador.',
        },
        // Issues are opened in the owner's name: for anyone else it doesn't exist.
        availableTo: (uid) => uid === env.MEMORY_OWNER_UID,
        instructions: readPrompt(new URL('./instructions.md', import.meta.url)),
        tools: [buildReportBugTool(reportBug)],
    }
}

export default createBugsSkill
