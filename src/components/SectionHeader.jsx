import Reveal from './Reveal';
export default function SectionHeader({ id, numeral, kicker, title, intro }) {
  return (
    <Reveal as="header" className="sec-head">
      <p className="eyebrow">Chapter {numeral} · {kicker}</p>
      <h2 id={`${id}-title`} className="sec-head__title">{title}</h2>
      <div className="divider"><i /></div>
      {intro ? <p className="sec-head__intro">{intro}</p> : null}
    </Reveal>
  );
}
