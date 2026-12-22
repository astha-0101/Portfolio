import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from './components/Navigation';
import Loader from './components/Loader';
import WebGLFallback from './components/WebGLFallback';
import Hero from './sections/Hero';
import About from './sections/About';
import Projects from './sections/Projects';
import Skills from './sections/Skills';
import Achievements from './sections/Achievements';
import Contact from './sections/Contact';
import MusicToggle from './components/MusicToggle';
import { ACTIVE } from './sections/chapters';
import { animation } from './data/siteConfig';

const SECTION = { about: About, projects: Projects, skills: Skills, achievements: Achievements, contact: Contact };import { getQuality, hasWebGL } from './utils/quality';
import { playIntro } from './animations/introTimeline';
import { sceneState } from './scenes/sceneState';

gsap.registerPlugin(ScrollTrigger);
const HeroScene = lazy(() => import('./scenes/HeroScene'));

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e) { console.error('[scene] 3D scene failed, showing flat fallback:', e); this.props.onFail?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function App() {
  const quality = useMemo(() => getQuality(), []);
  const [webgl, setWebgl] = useState(() => hasWebGL());
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [deep, setDeep] = useState(false);
  const intro = useRef(null);
  const started = useRef(false);

  const startIntro = useCallback(() => {
    if (started.current) return;
    started.current = true;
    setReady(true);
    intro.current = playIntro({ reducedMotion: quality.reducedMotion });
  }, [quality.reducedMotion]);

  // no WebGL: the page is still a complete, beautiful experience
  useEffect(() => {
    if (!webgl) {
      document.documentElement.classList.add('intro-ui', 'intro-text', 'intro-done', 'no-webgl');
      setReady(true);
    }
  }, [webgl]);

  // if WebGL was refused (too many 3D tabs open, GPU busy), try again a few times before settling for the flat fallback
  useEffect(() => {
    if (webgl) return undefined;
    let n = 0;
    const id = setInterval(() => { n += 1; if (hasWebGL()) { clearInterval(id); document.documentElement.classList.remove('no-webgl'); setReady(false); started.current = false; setWebgl(true); } else if (n >= 6) clearInterval(id); }, 2500);
    return () => clearInterval(id);
  }, [webgl]);

  // never leave the visitor staring at a loader
  useEffect(() => {
    if (!webgl) return undefined;
    const t = setTimeout(() => { if (!started.current) { document.documentElement.classList.add('intro-ui', 'intro-text'); startIntro(); } }, 25000);
    return () => clearTimeout(t);
  }, [webgl, startIntro]);

  // skip the intro the moment the visitor wants to move
  useEffect(() => {
    const skip = () => intro.current?.skip();
    const keys = (e) => { if (['ArrowDown', 'PageDown', 'End', ' ', 'Enter', 'Escape'].includes(e.key)) skip(); };
    window.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('touchstart', skip, { passive: true });
    window.addEventListener('keydown', keys);
    return () => { window.removeEventListener('wheel', skip); window.removeEventListener('touchstart', skip); window.removeEventListener('keydown', keys); };
  }, []);

  // scroll → camera push (fully reversible via scrub)
  useEffect(() => {
    const tween = gsap.to(sceneState, {
      scroll: 1, ease: 'none',
      scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: 0.9, onUpdate: (self) => { if (self.progress > 0.02) intro.current?.skip(); } },
    });
    // About: the camera glides from the portal push to a shot of Scarlet (only needs to render while Home/About are on screen)
    const useAbout = animation.aboutCameraShot && ACTIVE.includes('about');
    const aboutTween = gsap.to(sceneState, {
      about: 1, ease: 'none',
      scrollTrigger: useAbout ? { trigger: '#about', start: 'top bottom', end: 'top 12%', scrub: 0.9 } : undefined,
    });
    // debug: ?about=0..1 pins the Chapter II camera blend (used for screenshot QA)
    const pinAbout = new URLSearchParams(window.location.search).get('about');
    if (pinAbout !== null) { aboutTween.scrollTrigger?.kill(); aboutTween.kill(); sceneState.about = parseFloat(pinAbout) || 0; }
    // Chapters III–VI: the fixed canvas stays behind the whole page. `chap` says how far through the hall we are.
    const pinChap = new URLSearchParams(window.location.search).get('chap');
    let tops = [], raf = 0, lastDeep = false;
    const measure = () => { tops = ACTIVE.map((id) => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + window.scrollY : 0; }); };
    const update = () => {
      raf = 0;
      let chap = 0;
      if (pinChap !== null) chap = parseFloat(pinChap) || 0;
      else if (tops.length > 1) {
        const y = window.scrollY + window.innerHeight * 0.55;
        if (y >= tops[0]) {
          let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
          chap = i < tops.length - 1 ? i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]) : tops.length - 1;
        }
      }
      sceneState.chap += (chap - sceneState.chap) * (pinChap !== null ? 1 : 0.35);
      const d = chap > 0.02;
      if (d !== lastDeep) { lastDeep = d; setDeep(d); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onResize = () => { measure(); onScroll(); };
    measure(); update();
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onResize);
    const remeasure = setTimeout(onResize, 1500); // fonts / images settle
    return () => { tween.scrollTrigger?.kill(); tween.kill(); aboutTween.scrollTrigger?.kill(); aboutTween.kill(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); clearTimeout(remeasure); cancelAnimationFrame(raf); };
  }, []);

  // subtle pointer parallax (desktop only)
  useEffect(() => {
    if (quality.isMobile || quality.reducedMotion || !animation.pointerParallax) return undefined;
    const move = (e) => { sceneState.pointer.x = (e.clientX / window.innerWidth - 0.5) * 2; sceneState.pointer.y = -(e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [quality]);

  return (
    <>
      <Navigation />
      <div className="stage" aria-hidden="true">
        {!webgl && <WebGLFallback />}
        {webgl && (
          <SceneBoundary onFail={() => setWebgl(false)}>
            <Suspense fallback={null}>
              <HeroScene quality={quality} deep={deep} onReady={startIntro} onProgress={setProgress} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <MusicToggle />
      <Loader visible={webgl && !ready} progress={progress} />
      <main>
        <Hero />
        {ACTIVE.map((id) => { const S = SECTION[id]; return S ? <S key={id} /> : null; })}
      </main>
    </>
  );
}
