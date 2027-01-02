// Data of the 'issue' widget. Copy of web/src/chat/skills/bugs/issue.ts (itself a copy of CreatedIssue in
// backEnd/src/modules/chat/skills/bugs/domain/issue.ts): change them together.
export interface CreatedIssue {
  number: number
  title: string
  url: string
  labels: string[]
}
