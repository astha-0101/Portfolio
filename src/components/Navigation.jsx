import { useEffect, useState } from 'react';
import { NAV } from '../sections/chapters';
import { scrollToSection } from '../utils/scroll';

export default function Navigation() {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-chapter]').forEach((el) => io.observe(el));
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [open]);

  const go = (id) => (e) => { e.preventDefault(); setOpen(false); scrollToSection(id); };

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}>
      <a className="nav__brand" href="#home" onClick={go('home')} aria-label="Astha Singh — back to the portal">
        <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
          <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="20" cy="20" r="14.5" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".6" />
          <path d="M20 8l3.2 8L32 20l-8.8 3.8L20 32l-3.2-8.2L8 20l8.8-4z" fill="#8C172D" stroke="currentColor" strokeWidth="1" />
        </svg>
        <span>Astha</span>
      </a>
      <button className="nav__toggle" aria-expanded={open} aria-controls="nav-links" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
        <span /><span />
      </button>
      <nav id="nav-links" className="nav__links" aria-label="Primary">
        {NAV.map(({ id, label }) => (
          <a key={id} href={`#${id}`} onClick={go(id)} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'true' : undefined}>
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </header>
  );
}
