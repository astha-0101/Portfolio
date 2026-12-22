/** Shown when WebGL is unavailable or the 3D scene fails: a layered, still-atmospheric CSS portal. */
export default function WebGLFallback() {
  return (
    <div className="fallback">
      <div className="fallback__glow" />
      <svg className="fallback__portal" viewBox="0 0 300 420" aria-hidden="true">
        <defs>
          <radialGradient id="veil" cx="50%" cy="55%" r="60%">
            <stop offset="0" stopColor="#ff4a74" /><stop offset=".45" stopColor="#7a2fb8" /><stop offset="1" stopColor="#120a26" />
          </radialGradient>
          <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stopColor="#8a5a22" /><stop offset=".5" stopColor="#f3c777" /><stop offset="1" stopColor="#8a5a22" /></linearGradient>
        </defs>
        <path d="M40 410V180Q40 60 150 10Q260 60 260 180V410Z" fill="#1d1830" stroke="url(#gold)" strokeWidth="5" />
        <path d="M66 396V184Q66 84 150 40Q234 84 234 184V396Z" fill="url(#veil)" stroke="url(#gold)" strokeWidth="2" />
      </svg>
      <div className="fallback__motes" />
    </div>
  );
}
