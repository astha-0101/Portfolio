import { scrollToSection } from '../utils/scroll';
import { personal, education } from '../data/portfolioData';
import { has } from '../utils/data';

const [first, ...rest] = personal.name.split(' ');
const edu = education[0];

export default function Hero() {
  return (
    <section id="home" className="hero" data-chapter aria-labelledby="hero-name">
      <div className="hero__copy">
        <p className="eyebrow reveal" style={{ '--i': 0 }}>Chapter I · The Portal</p>
        <h1 id="hero-name" className="hero__name reveal" style={{ '--i': 1 }}>
          <span>{first}</span>{rest.length ? <> <span>{rest.join(' ')}</span></> : null}
        </h1>
        <div className="divider reveal" style={{ '--i': 2 }}><i /></div>
        <blockquote className="hero__quote reveal" style={{ '--i': 3 }}>
          “{personal.tagline}”
        </blockquote>
        <p className="hero__role reveal" style={{ '--i': 4 }}>{personal.roles.map((r, i) => <span key={r}>{i > 0 && <b aria-hidden="true"> | </b>}{r}</span>)}</p>
        {edu && <p className="hero__meta reveal" style={{ '--i': 5 }}>{[edu.shortDegree || edu.degree, edu.institution].filter(has).join(' · ')}</p>}
        <div className="hero__cta reveal" style={{ '--i': 6 }}>
          <a className="btn btn--primary" href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>Enter My World</a>
          <a className="btn btn--ghost" href="#projects" onClick={(e) => { e.preventDefault(); scrollToSection('projects'); }}>Explore My Work</a>
        </div>
      </div>
      <a className="scroll-cue reveal" style={{ '--i': 8 }} href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }} aria-label="Scroll to the next chapter">
        <span className="scroll-cue__label">Scroll</span>
        <span className="scroll-cue__line"><i /></span>
      </a>
    </section>
  );
}
