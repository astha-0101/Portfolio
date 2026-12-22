import { useCallback, useEffect, useRef, useState } from 'react';
import { projects, chapters } from '../data/portfolioData';
import { layout } from '../data/siteConfig';
import { has, list, isUrl } from '../utils/data';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import Icon from '../components/Icon';

const c = chapters.projects;
const L = layout.projects || {};
const MAXT = L.maxTechChips ?? 5;

function Links({ p, stop }) {
  const gh = isUrl(p.github), lv = isUrl(p.live);
  if (!gh && !lv) return null;
  return (
    <div className="links" onClick={stop ? (e) => e.stopPropagation() : undefined}>
      {gh && <a className="btn btn--ghost btn--sm" href={p.github} target="_blank" rel="noopener noreferrer"><Icon name="github" size={16} /> GitHub</a>}
      {lv && <a className="btn btn--primary btn--sm" href={p.live} target="_blank" rel="noopener noreferrer"><Icon name="external" size={16} /> Live demo</a>}
    </div>
  );
}

function Card({ p, i, onOpen }) {
  return (
    <Reveal as="article" className="pcard grimoire" index={i % 3} style={p.accent ? { '--accent': p.accent } : undefined}>
      {L.detailPanel !== false && <button className="pcard__hit" onClick={(e) => onOpen(p, e.currentTarget)} aria-haspopup="dialog" aria-label={`Open ${p.title} details`} />}
      <span className="pcard__spine" aria-hidden="true"><i /><i /><i /></span>
      <span className="pcard__clasp" aria-hidden="true" />
      <span className="pcard__spark" aria-hidden="true"><i /><i /><i /></span>
      <div className="pcard__relic"><Icon name={p.icon || 'sigil'} size={34} /></div>
      {has(p.year) || has(p.status) ? <p className="card__label">{[p.year, p.status].filter(has).join(' · ')}</p> : null}
      <h3>{p.title}</h3>
      {L.showTagline !== false && has(p.tagline) && <p className="pcard__tag">{p.tagline}</p>}
      <p className="pcard__sum">{p.summary}</p>
      {p.highlight && has(p.highlight.value) && <p className="badge"><b>{p.highlight.value}</b> {p.highlight.label}</p>}
      {has(p.tech) && <div className="chips chips--sm">{p.tech.slice(0, MAXT).map((t) => <span className="chip" key={t}>{t}</span>)}{p.tech.length > MAXT && <span className="chip chip--more">+{p.tech.length - MAXT}</span>}</div>}
      <div className="pcard__foot">
        {L.detailPanel !== false ? <span className="pcard__more">Read the grimoire <Icon name="scroll" size={16} /></span> : <span />}
        <Links p={p} stop />
      </div>
    </Reveal>
  );
}

function Modal({ p, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; el?.focus();
    document.body.style.overflow = 'hidden';
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && el) { // focus trap
        const f = [...el.querySelectorAll('a[href],button:not([disabled])')];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === el)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [onClose]);
  const desc = list(p.description);
  return (
    <div className="modal" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__panel book" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1} ref={ref} style={p.accent ? { '--accent': p.accent } : undefined}>
        <button className="modal__close" onClick={onClose} aria-label="Close"><Icon name="close" size={20} /></button>
        <div className="book__page book__page--l">
          <div className="pcard__relic"><Icon name={p.icon || 'sigil'} size={34} /></div>
          <p className="card__label">Grimoire{has(p.year) ? ` · ${p.year}` : ''}{has(p.status) ? ` · ${p.status}` : ''}</p>
          <h3 id="modal-title">{p.title}</h3>
          {has(p.tagline) && <p className="pcard__tag">{p.tagline}</p>}
          {(desc.length ? desc : [p.summary]).map((d) => <p className="modal__p" key={d}>{d}</p>)}
          {has(p.relic) && <p className="modal__relic"><Icon name="crystal" size={16} /> {p.relic}</p>}
        </div>
        <div className="book__page book__page--r">
          {p.highlight && has(p.highlight.value) && <p className="badge"><b>{p.highlight.value}</b> {p.highlight.label}</p>}
          {has(p.highlights) && <><h4>Incantations</h4><ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul></>}
          {has(p.tech) && <><h4>Ingredients</h4><div className="chips chips--sm">{p.tech.map((t) => <span className="chip" key={t}>{t}</span>)}</div></>}
          <Links p={p} />
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const onOpen = (p, el) => { opener.current = el; setOpen(p); };
  const close = useCallback(() => { setOpen(null); opener.current?.focus?.(); }, []);
  return (
    <section id="projects" className="sec sec--lab" data-chapter aria-labelledby="projects-title">
      <div className="sec__inner">
        <div className="lab__lights" aria-hidden="true"><i /><i /><i /></div>
        <SectionHeader id="projects" {...c} />
        <div className="pgrid" style={Number.isInteger(L.columns) ? { '--cols': L.columns } : undefined} data-cols={Number.isInteger(L.columns) ? L.columns : 'auto'}>{projects.map((p, i) => <Card key={p.id || p.title} p={p} i={i} onOpen={onOpen} />)}</div>
      </div>
      {open && <Modal p={open} onClose={close} />}
    </section>
  );
}
