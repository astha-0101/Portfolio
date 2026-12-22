/**
 * ════════════════════════════════════════════════════════════════════════════
 *  siteConfig.js — how the site LOOKS and BEHAVES.
 *  (Your content is in portfolioData.js, file paths are in assetsConfig.js.)
 * ════════════════════════════════════════════════════════════════════════════
 */

/* ── THEME ────────────────────────────────────────────────────────────────
 * Colours are applied to the whole page (CSS variables) when the site loads.
 * Any colour left out keeps its default. Use #rrggbb.
 * NOTE: the 3D hall (Chapter I) has its own lighting; these colours drive the page UI.
 */
export const theme = {
  colors: {
    midnight: '#17151f',   // page background
    crimson: '#8c172d',    // buttons, seals, accents
    crimsonBright: '#b3203d',
    gold: '#d49a45',       // headings, borders, highlights
    goldLight: '#f3c777',
    parchment: '#e9dcc7',  // body text
    purple: '#2b1b45',     // atmospheric glow
  },
  /* Fonts: the names below are used in the CSS. To use a different font, install its
   * @fontsource package, import it in src/main.jsx, then put its family name here. */
  fonts: {
    display: "'Cinzel', 'Cormorant Garamond', Georgia, serif",
    serif: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
    body: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
};

/* ── SECTIONS: order + visibility ─────────────────────────────────────────
 * The order here is the order on the page AND in the navigation.
 * Set `visible: false` to remove a chapter (it disappears from the nav too).
 * Keep 'about' directly after the hero if you want Scarlet's Chapter II camera shot to work.
 */
export const sections = [
  { id: 'about', visible: true },
  { id: 'projects', visible: true },
  { id: 'skills', visible: true },
  { id: 'achievements', visible: true },
  { id: 'contact', visible: true },
];

/* ── LAYOUT ───────────────────────────────────────────────────────────────*/
export const layout = {
  projects: {
    /** 'auto' (fits as many as fit), or 1, 2, 3, 4 columns on desktop. Always 1 on phones. */
    columns: 2,
    /** How many technology chips to show on a card before "+N". */
    maxTechChips: 5,
    /** Show the italic tagline under the title. */
    showTagline: true,
    /** Show the "Read the grimoire" detail panel when a card is clicked. */
    detailPanel: true,
  },
  contentMaxWidth: '72rem',
};

/* ── ANIMATION ────────────────────────────────────────────────────────────*/
export const animation = {
  /** Chapters II–VI fade/slide in as you scroll. (Always off for visitors who prefer reduced motion.) */
  scrollReveal: true,
  /** Camera glides from the portal to Scarlet when you reach Chapter II. */
  aboutCameraShot: true,
  /** Subtle camera sway following the mouse (desktop only). */
  pointerParallax: true,
};

/* ── VISUAL EFFECTS ───────────────────────────────────────────────────────
 * Switch off for a lighter site on slow computers.
 */
export const effects = {
  particles: true,      // floating embers/dust in the hall
};

/* ── MUSIC ────────────────────────────────────────────────────────────────
 * Needs an audio file: set `audio.music` in assetsConfig.js (e.g. '/audio/ambience.mp3').
 * Browsers never allow autoplay with sound, so a small speaker button appears; the visitor opts in.
 */
export const music = {
  enabled: true,
  volume: 0.35,   // 0 – 1
  loop: true,
};

/* ── OWL (Chapter VI) ─────────────────────────────────────────────────────
 * A small owl flies in carrying a letter, hovers above the envelope, drops the letter in (the envelope
 * then opens) and flies away. Plays once per visit. It is skipped automatically when WebGL is missing
 * or the visitor prefers reduced motion — the envelope then simply opens by itself.
 * Set `enabled: false` to remove it completely (the owl file is then never downloaded).
 */
export const owl = {
  enabled: true,
  wingspan: 0.2,       // owl size as a fraction of the screen width (0.12 – 0.3 looks right)
  showLetter: true,    // carry the little sealed letter
  sparkles: true,      // faint golden trail
  showCredit: false,    // footer credit line (required by the owl model's licence — keep it on)
};
