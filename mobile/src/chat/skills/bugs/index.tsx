// Copy of web/src/chat/skills/bugs/index.tsx: change both together.
import type { SkillUi } from '../../skill'
import { BugIcon } from './icons'
import type { CreatedIssue } from './issue'
import { IssueCard } from './IssueCard'

export const bugs: SkillUi = {
  tools: {
    report_bug: { icon: BugIcon, label: 'Reportando el bug', done: (n) => (n === 1 ? 'reportó 1 bug' : `reportó ${n} bugs`) },
  },
  widgets: {
    issue: (data) => <IssueCard issue={data as CreatedIssue} />,
  },
}
