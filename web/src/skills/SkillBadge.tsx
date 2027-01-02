import { base } from '../chat/icon-base'
import { SKILLS } from '../chat/skills'

// The icon of a skill on the Skills page, in its color, or gray while it is
// off. Only decoration: the name and the switch already say it all.
function SkillBadge({ id, enabled }: { id: string; enabled: boolean }) {
  const badge = SKILLS.find((skill) => skill.badge?.id === id)?.badge
  const Icon = badge?.icon
  const size = { width: 24, height: 24, strokeWidth: 1.8 }

  return (
    <span className={`sk-badge sk-badge--${enabled ? (badge?.color ?? 'cyan') : 'off'}`} aria-hidden="true">
      {/* A skill the page doesn't know yet gets a spark. */}
      {Icon ? <Icon {...size} /> : <svg {...base(24)}><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z" /></svg>}
    </span>
  )
}

export default SkillBadge
