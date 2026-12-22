import { useEffect, useRef, useState } from 'react';
import { music } from '../data/siteConfig';
import { audio } from '../data/assetsConfig';

/** Optional ambience. Renders nothing unless siteConfig.music.enabled AND assetsConfig.audio.music is set. */
export default function MusicToggle() {
  const el = useRef(null);
  const [on, setOn] = useState(false);
  const active = music.enabled && audio.music;
  useEffect(() => () => el.current?.pause(), []);
  if (!active) return null;
  const toggle = async () => {
    if (!el.current) { el.current = new Audio(audio.music); el.current.loop = music.loop !== false; el.current.volume = music.volume ?? 0.35; }
    try { if (on) { el.current.pause(); setOn(false); } else { await el.current.play(); setOn(true); } } catch { setOn(false); }
  };
  return (
    <button className="music" onClick={toggle} aria-pressed={on} aria-label={on ? 'Mute ambience' : 'Play ambience'}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9z" />{on ? <path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12" /> : <path d="m17 9 5 6M22 9l-5 6" />}
      </svg>
    </button>
  );
}
