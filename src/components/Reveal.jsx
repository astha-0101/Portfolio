import { useEffect, useRef } from 'react';
import { animation } from '../data/siteConfig';

/** Adds `.in-view` once the element scrolls into view (one shared observer). Children use `.sr` + --i for stagger. */
let io;
function observer() {
  if (io) return io;
  io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  return io;
}
export default function Reveal({ as: Tag = 'div', className = '', index = 0, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!animation.scrollReveal || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.classList.add('in-view'); return undefined; }
    const o = observer(); o.observe(el);
    return () => o.unobserve(el);
  }, []);
  return <Tag ref={ref} className={`sr ${className}`} style={{ '--i': index }} {...rest}>{children}</Tag>;
}
