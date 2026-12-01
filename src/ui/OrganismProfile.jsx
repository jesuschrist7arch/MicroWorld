import { useState } from 'react'
import { GROUPS } from '../data/organisms.js'

const TABS = [
  ['overview', 'Overview'],
  ['structure', 'Structure'],
  ['reproduction', 'Reproduction'],
  ['facts', 'Facts'],
  ['classification', 'Classification'],
  ['sources', 'Sources'],
]

// The full profile of one organism, in tabs. Used by the specimen card and the library.
export default function OrganismProfile({ organism, actions, showModelNotes = true }) {
  const [tab, setTab] = useState('overview')
  const group = GROUPS[organism.group]

  return (
    <div className="profile">
      <p className="chip" style={{ '--chip': group.color }}>
        <span aria-hidden="true" />
        {group.label}
      </p>
      <h2 className="sci-name">{organism.scientificName}</h2>
      <p className="card-descriptor">
        {organism.commonName} · {organism.descriptor}
      </p>

      {actions && <div className="profile-actions">{actions}</div>}

      <div className="tabs" role="tablist" aria-label="Profile sections">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="tab-body" role="tabpanel">
        {tab === 'overview' && (
          <>
            <dl className="facts">
              <div>
                <dt>Size</dt>
                <dd>{organism.size}</dd>
              </div>
              <div>
                <dt>Habitat</dt>
                <dd>
                  <Statements items={organism.habitat} plain />
                </dd>
              </div>
            </dl>
            <Section title="Characteristics" items={organism.characteristics} />
            <p className="group-note">{group.blurb}</p>
            {showModelNotes && (
              <section className="notice">
                <h3>Educational representation</h3>
                <p>The 3D model is stylised, not a microscopy image.</p>
                <ul>
                  {organism.modelNotes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
        {tab === 'structure' && <Section title="Structure" items={organism.structure} />}
        {tab === 'reproduction' && <Section title="How it reproduces" items={organism.reproduction} />}
        {tab === 'facts' && <Section title="Interesting facts" items={organism.facts} />}
        {tab === 'classification' && (
          <section className="card-section">
            <h3>Classification</h3>
            <ol className="taxonomy">
              {organism.classification.map(([rank, name]) => (
                <li key={rank}>
                  <span>{rank}</span>
                  <em>{name}</em>
                </li>
              ))}
            </ol>
            <p className="group-note">Classifications change as scientists learn more. This follows current databases; older names are given in brackets.</p>
          </section>
        )}
        {tab === 'sources' && (
          <section className="card-section">
            <h3>References</h3>
            <ul className="references">
              {organism.references.map((r) => (
                <li key={r.url}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {r.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {['overview', 'structure', 'reproduction', 'facts'].includes(tab) && (
        <p className="legend">
          <span className="badge">Simplified</span> marks a statement shortened for learning. Everything else is established science.
        </p>
      )}
    </div>
  )
}

function Section({ title, items }) {
  return (
    <section className="card-section">
      <h3>{title}</h3>
      <Statements items={items} />
    </section>
  )
}

function Statements({ items, plain = false }) {
  if (plain && items.length === 1 && !items[0].simplified) return items[0].text
  return (
    <ul className="statements">
      {items.map((item) => (
        <li key={item.text}>
          {item.simplified && <span className="badge">Simplified</span>}
          {item.text}
        </li>
      ))}
    </ul>
  )
}
