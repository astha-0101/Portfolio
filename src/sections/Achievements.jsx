import { achievements, experience, chapters } from '../data/portfolioData';
import { dateRange, has, isUrl } from '../utils/data';
import Reveal from '../components/Reveal';
import SectionHeader from '../components/SectionHeader';
import Icon from '../components/Icon';

const c = chapters.achievements;
const ICON = { academic: 'grad', competition: 'trophy', certification: 'scroll', milestone: 'star' };
const KIND = { academic: 'Academic record', competition: 'Competition', certification: 'Certification', milestone: 'Milestone' };

/** Chapter V: genuine achievements (parchment records) + the experience ledger (hidden while `experience` is empty). */
export default function Achievements() {
  return (
    <section id="achievements" className="sec sec--legends" data-chapter aria-labelledby="achievements-title">
      <div className="sec__inner">
        <SectionHeader id="achievements" {...c} />
        <div className="agrid">
          {achievements.map((a, i) => (
            <Reveal as="article" className="record" index={i % 3} key={a.id || a.title}>
              <span className="record__ribbon" aria-hidden="true"><Icon name={ICON[a.type] || 'star'} size={18} /></span>
              <p className="record__kind">{KIND[a.type] || 'Record'}</p>
              {has(a.metric) && <p className="record__metric">{a.metric}</p>}
              <h3>{a.title}</h3>
              {(has(a.issuer) || has(a.date)) && <p className="record__meta">{[a.issuer, a.date].filter(has).join(' · ')}</p>}
              {has(a.description) && <p className="record__desc">{a.description}</p>}
              {isUrl(a.link) && <a className="record__link" href={a.link} target="_blank" rel="noopener noreferrer">View record <Icon name="external" size={14} /></a>}
              <span className="record__seal" aria-hidden="true" />
            </Reveal>
          ))}
        </div>

        {has(experience) && (
          <div className="ledger" aria-label="Experience">
            <Reveal as="h3" className="ledger__title"><Icon name="briefcase" size={20} /> Experience</Reveal>
            <ol className="ledger__list">
              {experience.map((x, i) => (
                <Reveal as="li" className="entry" index={i % 3} key={x.id || x.role + x.org}>
                  <span className="entry__dot" aria-hidden="true" />
                  <div className="entry__card">
                    {(has(x.type) || dateRange(x)) && <p className="card__label">{[x.type, dateRange(x)].filter(has).join(' · ')}</p>}
                    <h4>{x.role}{has(x.org) ? <span> · {x.org}</span> : null}</h4>
                    {has(x.location) && <p className="entry__loc">{x.location}</p>}
                    {has(x.summary) && <p>{x.summary}</p>}
                    {has(x.highlights) && <ul>{x.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                    {has(x.tech) && <div className="chips chips--sm">{x.tech.map((t) => <span className="chip" key={t}>{t}</span>)}</div>}
                    {isUrl(x.link) && <a className="record__link" href={x.link} target="_blank" rel="noopener noreferrer">Learn more <Icon name="external" size={14} /></a>}
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
