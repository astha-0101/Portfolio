import { skills, skillCategories, chapters } from '../data/portfolioData';
import { has } from '../utils/data';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';

const c = chapters.skills;
const SHAPES = ['round', 'tall', 'flask'];

/** One potion bottle. Every bottle is filled to the same level on purpose — it is decoration, NOT a skill level. */
function Bottle({ name, note, color, shape, delay }) {
  return (
    <li className={`bottle bottle--${shape}`} style={{ '--potion': color, '--d': `${delay}s` }} title={note || undefined}>
      <svg viewBox="0 0 64 84" className="bottle__svg" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={`glass-${shape}`}>
            {shape === 'round' && <path d="M26 22h12v8c9 4 15 12 15 22 0 11-8 20-21 20S11 63 11 52c0-10 6-18 15-22z" />}
            {shape === 'tall' && <path d="M25 8h14v10l7 6v46c0 4-3 7-7 7H25c-4 0-7-3-7-7V24l7-6z" />}
            {shape === 'flask' && <path d="M26 8h12v22l16 34c2 5-1 9-6 9H16c-5 0-8-4-6-9l16-34z" />}
          </clipPath>
        </defs>
        <g clipPath={`url(#glass-${shape})`}>
          <rect x="0" y="44" width="64" height="40" className="bottle__liquid" />
          <ellipse cx="32" cy="44" rx="30" ry="3" className="bottle__surface" />
          <circle cx="24" cy="60" r="2" className="bottle__bubble b1" /><circle cx="38" cy="55" r="1.6" className="bottle__bubble b2" /><circle cx="31" cy="66" r="1.2" className="bottle__bubble b3" />
        </g>
        {shape === 'round' && <path d="M26 22h12v8c9 4 15 12 15 22 0 11-8 20-21 20S11 63 11 52c0-10 6-18 15-22z" className="bottle__glass" />}
        {shape === 'tall' && <path d="M25 8h14v10l7 6v46c0 4-3 7-7 7H25c-4 0-7-3-7-7V24l7-6z" className="bottle__glass" />}
        {shape === 'flask' && <path d="M26 8h12v22l16 34c2 5-1 9-6 9H16c-5 0-8-4-6-9l16-34z" className="bottle__glass" />}
        <rect x="26" y={shape === 'round' ? 15 : 1} width="12" height="8" rx="2" className="bottle__cork" />
        <path d="M22 34v26" className="bottle__shine" />
      </svg>
      <span className="bottle__label">{name}</span>
      {has(note) && <small className="bottle__note">{note}</small>}
    </li>
  );
}

export default function Skills() {
  const known = new Set(skillCategories.map((k) => k.id));
  const shelves = skillCategories.map((k) => ({ ...k, items: skills.filter((s) => s.category === k.id) }));
  const loose = skills.filter((s) => !known.has(s.category));
  if (loose.length) shelves.push({ id: 'other', title: 'Other', blurb: '', color: '#d49a45', items: loose });
  return (
    <section id="skills" className="sec sec--alchemy" data-chapter aria-labelledby="skills-title">
      <div className="alchemy__motes" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <div className="sec__inner">
        <SectionHeader id="skills" {...c} />
        <div className="cabinets">
          {shelves.filter((s) => s.items.length).map((s, i) => (
            <Reveal as="article" className="cabinet" index={i % 3} key={s.id} style={{ '--potion': s.color }}>
              <header className="cabinet__head"><h3>{s.title}</h3>{has(s.blurb) && <p>{s.blurb}</p>}</header>
              <ul className="cabinet__shelf">
                {s.items.map((it, j) => <Bottle key={it.name} name={it.name} note={it.note} color={it.color || s.color} shape={SHAPES[(i + j) % 3]} delay={((i * 3 + j) % 7) * 0.4} />)}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
