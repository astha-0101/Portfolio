import { personal, education, projects, chapters } from '../data/portfolioData';
import { dateRange, has, list } from '../utils/data';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import Icon from '../components/Icon';

const c = chapters.about;

function Grade({ grade }) {
  if (!grade || !has(grade.value)) return null;
  const pct = grade.scale ? Math.min(1, parseFloat(grade.value) / parseFloat(grade.scale)) : 0;
  const R = 26, C = 2 * Math.PI * R;
  return (
    <div className="grade" aria-label={`${grade.label || 'Grade'} ${grade.value}${grade.scale ? ` out of ${grade.scale}` : ''}`}>
      <svg viewBox="0 0 64 64" width="72" height="72" aria-hidden="true">
        <circle cx="32" cy="32" r={R} className="grade__track" />
        {pct > 0 && <circle cx="32" cy="32" r={R} className="grade__bar" strokeDasharray={`${C * pct} ${C}`} transform="rotate(-90 32 32)" />}
      </svg>
      <div className="grade__text"><b>{grade.value}</b>{grade.scale ? <small>/ {grade.scale}</small> : null}<span>{grade.label}</span></div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="sec sec--about" data-chapter aria-labelledby="about-title">
      <div className="about__spacer" aria-hidden="true" />
      <div className="sec__inner about__grid">
        <div className="about__panel">
          <SectionHeader id="about" {...c} />
          <Reveal className="about__copy" index={1}>
            {list(personal.about).map((p) => <p key={p}>{p}</p>)}
          </Reveal>
          {has(personal.interests) && (
            <Reveal className="chips" index={2} aria-label="Interests">
              {personal.interests.map((t) => <span className="chip" key={t}>{t}</span>)}
            </Reveal>
          )}

          <div className="about__cards">
            {education.map((e, i) => (
              <Reveal as="article" className="card edu" index={i + 2} key={e.id || e.degree}>
                <Icon name="grad" size={26} className="card__icon" />
                <div className="edu__body">
                  <p className="card__label">Education{dateRange(e) ? ` · ${dateRange(e)}` : ''}</p>
                  <h3>{e.degree}</h3>
                  <p className="edu__inst">{e.institution}</p>
                  {list(e.notes).map((n) => <p className="edu__note" key={n}>{n}</p>)}
                </div>
                <Grade grade={e.grade} />
              </Reveal>
            ))}
          </div>

          <Reveal className="stats" index={3}>
            {has(projects) && <div><b>{projects.length}</b><span>Projects built</span></div>}
                      </Reveal>
        </div>
      </div>
    </section>
  );
}
