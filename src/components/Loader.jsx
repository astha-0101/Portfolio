export default function Loader({ visible, progress = 0 }) {
  return (
    <div className={`loader ${visible ? '' : 'loader--hidden'}`} role="status" aria-live="polite" aria-hidden={!visible}>
      <svg className="loader__sigil" viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="54" fill="none" stroke="#D49A45" strokeWidth="1.2" strokeDasharray="2 6" />
        <circle cx="60" cy="60" r="44" fill="none" stroke="#D49A45" strokeWidth=".8" opacity=".7" />
        <path d="M60 22l8 22 22 8-22 8-8 22-8-22-22-8 22-8z" fill="none" stroke="#D49A45" strokeWidth="1.2" />
      </svg>
      <p className="loader__text">Lighting the lanterns…</p>
      <div className="loader__bar"><i style={{ transform: `scaleX(${Math.max(0.04, progress / 100)})` }} /></div>
    </div>
  );
}
