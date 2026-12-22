import { chapters } from '../data/portfolioData';
import { sections } from '../data/siteConfig';

/** Visible chapters, in the order set in siteConfig.js → `sections`. Nav and page both derive from this. */
export const ACTIVE = sections.filter((s) => s.visible !== false && chapters[s.id]).map((s) => s.id);
export const NAV = [{ id: 'home', label: 'Home' }, ...ACTIVE.map((id) => ({ id, label: chapters[id].kicker }))];
