/** Device-aware render budget. Tuned for 8 GB RAM / Intel integrated graphics as the baseline. */
export function getQuality() {
  const w = typeof window !== 'undefined' ? window : null;
  const isMobile = !!w && (w.matchMedia('(max-width: 820px)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent));
  const reducedMotion = !!w && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowMem = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 4;
  const low = isMobile || lowMem;
  return {
    isMobile, reducedMotion, low,
    dpr: isMobile ? [1, 1.25] : [1, 1.5],
    textureSize: low ? 384 : 512,
    dust: isMobile ? 170 : 460,
    embers: isMobile ? 30 : 70,
    shadows: !isMobile,
    shadowMap: 1024,
    anisotropy: isMobile ? 2 : 4,
    antialias: !isMobile,
  };
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // give the context slot back straight away (browsers cap live contexts)
    return !!(window.WebGLRenderingContext && gl);
  } catch { return false; }
}
