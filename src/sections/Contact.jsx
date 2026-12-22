import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { personal, socials, contact, chapters } from '../data/portfolioData';
import { owl as owlCfg } from '../data/siteConfig';
import { credits } from '../data/assetsConfig';
import { hasWebGL } from '../utils/quality';
import { has, isUrl } from '../utils/data';
import Icon from '../components/Icon';
import SectionHeader from '../components/SectionHeader';

const c = chapters.contact;
const OwlFlight = lazy(() => import('../components/OwlFlight'));
const owlPossible = () => owlCfg.enabled && hasWebGL() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = 2000;

export default function Contact() {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', email: '', message: '', website: '' }); // `website` = honeypot
  const [err, setErr] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error | unconfigured
  const [note, setNote] = useState('');
  const sec = useRef(null);

  // Chapter VI entrance. With the owl: it loads as the chapter approaches, flies in when the chapter is reached, and its
  // delivery opens the envelope. Without it (disabled / no WebGL / reduced motion / load failure) the envelope opens by itself.
  const [owlOn] = useState(owlPossible);
  const [owlNear, setOwlNear] = useState(false);
  const [owlGo, setOwlGo] = useState(false);
  const [owlGone, setOwlGone] = useState(false);
  const env = useRef(null);
  useEffect(() => {
    const el = sec.current; if (!el) return undefined;
    const timers = [];
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOwlNear(true); near.disconnect(); } }, { rootMargin: '120% 0px 120% 0px' });
    const view = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      view.disconnect();
      if (owlOn) { setOwlGo(true); timers.push(setTimeout(() => setOpen(true), 14000)); } // failsafe: never leave the envelope shut
      else timers.push(setTimeout(() => setOpen(true), 500));
    }, { threshold: 0.35 });
    if (owlOn) near.observe(el);
    view.observe(el);
    return () => { near.disconnect(); view.disconnect(); timers.forEach(clearTimeout); };
  }, [owlOn]);
  const owlFail = () => { setOwlGone(true); setOpen(true); };

  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); if (err[k]) setErr((s) => ({ ...s, [k]: '' })); };
  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Please tell me your name.';
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'That email doesn’t look right.';
    if (f.message.trim().length < 10) e.message = 'A few more words, please (at least 10 characters).';
    if (f.message.length > MAX) e.message = `Please keep it under ${MAX} characters.`;
    setErr(e); return Object.keys(e).length === 0;
  };

  const busy = useRef(false); // synchronous lock: blocks double-clicks / double-Enter before React re-renders
  const submit = async (ev) => {
    ev.preventDefault();
    if (busy.current || status === 'sending') return;
    if (!validate()) return;
    if (f.website) { setStatus('sent'); return; } // bots: pretend success, send nothing
    // Sending needs a form service: endpoint AND access key (see portfolioData.js → contact). Never fake a delivery.
    if (!(isUrl(contact.formEndpoint) && has(contact.formAccessKey))) { setStatus('unconfigured'); return; }
    const subject = `${contact.subjectPrefix || 'Portfolio message'} — ${f.name.trim()}`;
    busy.current = true; setStatus('sending'); setNote('');
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const body = { access_key: contact.formAccessKey, name: f.name.trim(), email: f.email.trim(), message: f.message.trim(), subject, from_name: 'Portfolio contact form' };
      const r = await fetch(contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.success !== true) throw new Error(data.message || String(r.status)); // success only when the service confirms it
      setStatus('sent'); setNote('Your letter has been delivered. Thank you — I’ll reply soon!'); setF({ name: '', email: '', message: '', website: '' });
    } catch {
      setStatus('error'); setNote('The raven lost its way and your message was not sent. Please try again, or write to me directly at the address on the right.');
    } finally { clearTimeout(timer); busy.current = false; }
  };

  const links = socials.filter((s) => isUrl(s.url));
  const mailOk = has(personal.email);

  return (
    <section id="contact" ref={sec} className="sec sec--solid sec--contact" data-chapter aria-labelledby="contact-title">
      <div className="sec__inner contact">
        <SectionHeader id="contact" {...c} intro="" />
        {/* Reserved for the future animated owl: an empty, aria-hidden stage above the envelope. */}
        <div className="owl-stage" data-owl-slot aria-hidden="true" />
        <div ref={env} className={`envelope ${open ? 'is-open' : ''}`}>
          <div className="envelope__back" aria-hidden="true" />
          <div className="envelope__letter">
            <p className="envelope__quote">“{contact.letter}”</p>
          </div>
          <div className="envelope__front" aria-hidden="true" />
          <div className="envelope__flap" aria-hidden="true"><span className="envelope__seal"><Icon name="seal" size={22} /></span></div>
        </div>
        <button className="btn btn--ghost btn--sm envelope__toggle" onClick={() => setOpen((o) => !o)} aria-pressed={open}>{open ? 'Seal the letter' : 'Break the seal'}</button>

        <div className="contact__body">
          <form className="form" onSubmit={submit} noValidate aria-label="Send me a message">
            <div className="field">
              <label htmlFor="c-name">Your name</label>
              <input id="c-name" value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!err.name} aria-describedby={err.name ? 'e-name' : undefined} />
              {err.name && <p className="field__err" id="e-name" role="alert">{err.name}</p>}
            </div>
            <div className="field">
              <label htmlFor="c-email">Your email</label>
              <input id="c-email" type="email" value={f.email} onChange={set('email')} autoComplete="email" aria-invalid={!!err.email} aria-describedby={err.email ? 'e-email' : undefined} />
              {err.email && <p className="field__err" id="e-email" role="alert">{err.email}</p>}
            </div>
            <div className="field field--hp" aria-hidden="true">
              <label htmlFor="c-web">Website</label>
              <input id="c-web" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
            </div>
            <div className="field">
              <label htmlFor="c-msg">Your message</label>
              <textarea id="c-msg" rows={5} value={f.message} onChange={set('message')} aria-invalid={!!err.message} aria-describedby={err.message ? 'e-msg' : undefined} />
              {err.message && <p className="field__err" id="e-msg" role="alert">{err.message}</p>}
            </div>
            <button className="btn btn--primary" type="submit" disabled={status === 'sending'}>
              <Icon name="send" size={16} /> {status === 'sending' ? 'Sending…' : 'Send the letter'}
            </button>
            <div className="form__status" role="status" aria-live="polite">
              {status === 'sent' && <p className="ok"><Icon name="check" size={16} /> {note || 'Your letter is on its way. Thank you!'}</p>}
              {status === 'error' && <p className="bad">{note}</p>}
              {status === 'unconfigured' && <p className="bad">The messenger raven isn’t connected yet, so this form can’t deliver. Please email me directly{mailOk ? ` at ${personal.email}` : ''}{links.length ? ' or use the links below' : ''}.</p>}
            </div>
          </form>

          <aside className="reach">
            <h3>Or reach me directly</h3>
            {mailOk && <a className="reach__row" href={`mailto:${personal.email}`}><Icon name="mail" size={20} /><span>{personal.email}</span></a>}
            {links.map((s) => (
              <a className="reach__row" key={s.id + s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                <Icon name={s.id === 'mail' ? 'mail' : ['github', 'linkedin'].includes(s.id) ? s.id : 'link'} size={20} />
                <span>{s.label}{has(s.handle) ? <small>{s.handle}</small> : null}</span>
              </a>
            ))}
            {has(personal.location) && <p className="reach__loc">{personal.location}</p>}
          </aside>
        </div>
        {owlOn && owlNear && !owlGone && (
          <Suspense fallback={null}>
            <OwlFlight targetRef={env} go={owlGo} onDeliver={() => setOpen(true)} onDone={() => setOwlGone(true)} onFail={owlFail} />
          </Suspense>
        )}
        <footer className="foot">© {new Date().getFullYear()} {personal.name} · The magic behind the code
          {owlOn && owlCfg.showCredit !== false && credits.owl && <small>Owl model “{credits.owl.title}” by <a href={credits.owl.url} target="_blank" rel="noopener noreferrer">{credits.owl.author}</a> · {credits.owl.license}</small>}
        </footer>
      </div>
    </section>
  );
}
