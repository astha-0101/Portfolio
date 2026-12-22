import { theme } from '../data/siteConfig';

/** Writes siteConfig.js → theme into CSS variables. Called once at startup. */
export function applyTheme() {
  const r = document.documentElement.style;
  const c = theme.colors || {};
  const map = { midnight: '--midnight', crimson: '--crimson', crimsonBright: '--crimson-bright', gold: '--gold', goldLight: '--gold-light', parchment: '--parchment', purple: '--purple' };
  Object.entries(map).forEach(([k, v]) => { if (c[k]) r.setProperty(v, c[k]); });
  const f = theme.fonts || {};
  if (f.display) r.setProperty('--font-display', f.display);
  if (f.serif) r.setProperty('--font-serif', f.serif);
  if (f.body) r.setProperty('--font-body', f.body);
}
