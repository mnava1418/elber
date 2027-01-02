import { Link } from 'react-router-dom'
import { Card, Logo } from '../components'
import SkillBadge from '../skills/SkillBadge'
import { useSkills } from '../skills/useSkills'
import '../styles/Inicio.css'
import '../styles/Skills.css'

// What Elber can do for this user, each skill with its switch. It shares the
// dashboard's shell (.inicio).
function Skills() {
  const { skills, saving, error, toggle } = useSkills()

  return (
    <div className="inicio">
      <header className="inicio-nav">
        <Link to="/inicio" className="sk-back" aria-label="Volver al inicio">
          <Logo size="sm" />
        </Link>
      </header>

      <main className="inicio-main">
        <h1>Skills</h1>
        <p className="inicio-sub">Elige qué puede hacer Elber. Apagar un skill no borra tus datos.</p>

        {error && <p className="sk-error" role="alert">{error}</p>}
        {!skills && !error && <p className="sk-status" role="status">Cargando…</p>}

        {skills && (
          <ul className="sk-list">
            {skills.map((skill) => (
              <li key={skill.id}>
                <Card className="sk-card">
                  <SkillBadge id={skill.id} enabled={skill.enabled} />
                  <h2 id={`skill-${skill.id}`}>{skill.name}</h2>
                  <p id={`skill-${skill.id}-text`}>{skill.description}</p>
                  <button
                    type="button"
                    role="switch"
                    className="sk-switch"
                    aria-checked={skill.enabled}
                    aria-labelledby={`skill-${skill.id}`}
                    aria-describedby={`skill-${skill.id}-text`}
                    disabled={saving.includes(skill.id)}
                    onClick={() => toggle(skill)}
                  />
                </Card>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

export default Skills
