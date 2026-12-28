import { Card, Chip, Banner, Spinner, NeedProfile, formatDate } from './ui.jsx';

function Beats({ beats, label }) {
  if (!beats?.length) return null;
  return (
    <div className="beats">
      <div className="faint small" style={{ fontWeight: 600 }}>
        {label}
      </div>
      {beats.map((b) => (
        <div className="beat" key={`${b.start}-${b.action}`}>
          <span className="t">
            {Number(b.start).toFixed(1)}–{Number(b.end).toFixed(1)}s
          </span>
          <span>{b.action}</span>
        </div>
      ))}
    </div>
  );
}

export default function ConceptsSection({
  profile,
  concepts,
  concept,
  conceptMeta,
  onGenerate,
  onGenerateMore,
  onSelect,
  onBuildPrompts,
  busy,
  error,
  rotation,
  onClearRotation,
  onGoUpload
}) {
  if (!profile) return <NeedProfile onGoUpload={onGoUpload} what="creative concept generation" />;

  const recent = (rotation || []).slice(0, 12);
  const selectedId = concept?.templateId || null;

  return (
    <>
      <Card
        title="4 · Creative Concepts"
        subtitle="Concepts come from a category template library and rotate against your creative history, so recently used sequences are not picked again while unused ones remain."
        actions={
          <>
            <button type="button" className="btn small primary" onClick={onGenerate} disabled={busy}>
              {busy ? <Spinner /> : null}
              {concepts.length ? 'Generate new concept' : 'Generate concepts'}
            </button>
            {concepts.length > 1 ? (
              <button type="button" className="btn small" onClick={onGenerateMore} disabled={busy}>
                Add more
              </button>
            ) : null}
            <button type="button" className="btn small" onClick={onBuildPrompts} disabled={!selectedId || busy}>
              Build prompts →
            </button>
          </>
        }
      >
        <div className="row">
          <Chip tone="accent">Category: {profile.categoryLabel}</Chip>
          <Chip>Product: {profile.productName}</Chip>
          {conceptMeta ? (
            <Chip tone={conceptMeta.source === 'ai-model' ? 'good' : ''}>
              {conceptMeta.source === 'ai-model' ? 'AI model concepts' : 'Template library rotation'}
            </Chip>
          ) : null}
          {conceptMeta?.avoided ? <Chip tone="warn">Avoided {conceptMeta.avoided} recent template(s)</Chip> : null}
        </div>

        {error ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="bad" title="Concept generation failed">
              {error}
            </Banner>
          </div>
        ) : null}

        {conceptMeta?.aiError ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="warn" title="AI concept model unavailable">
              {conceptMeta.aiError} Local template rotation was used instead.
            </Banner>
          </div>
        ) : null}

        {conceptMeta?.aiUsed && conceptMeta.aiNotUsedReason ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="warn" title="AI concepts not used">
              {conceptMeta.aiNotUsedReason}. Local template rotation was used instead.
            </Banner>
          </div>
        ) : null}

        {conceptMeta?.usedFallback && !conceptMeta.aiError && !conceptMeta.aiNotUsedReason ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="warn" title="Rotation limit reached">
              Every template for this category has been used recently, so rotation restarted from the least recently used template.
            </Banner>
          </div>
        ) : null}

        {!concepts.length ? (
          <div className="empty" style={{ marginTop: 14 }}>
            No concepts yet. Generate a set for {profile.productName}; each concept carries its own 4-beat Clip 1 and 3-beat Clip 2
            storyboard on an exact 8-second grid.
          </div>
        ) : (
          <div className="concept-list" style={{ marginTop: 14 }}>
            {concepts.map((c) => (
              <div
                key={c.templateId}
                className={`concept ${selectedId === c.templateId ? 'selected' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(c)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(c);
                  }
                }}
              >
                <div className="concept-top">
                  <div>
                    <h3>{c.title}</h3>
                    <p className="angle">{c.angle}</p>
                  </div>
                  <div className="row">
                    <Chip>{c.scope}</Chip>
                    <Chip tone={selectedId === c.templateId ? 'accent' : ''}>
                      {selectedId === c.templateId ? 'Selected' : 'Select'}
                    </Chip>
                  </div>
                </div>
                {c.demoFocus ? (
                  <p className="small muted" style={{ margin: '8px 0 0' }}>
                    <strong>Demo focus:</strong> {c.demoFocus}
                  </p>
                ) : null}
                <div className="grid-2" style={{ marginTop: 10, gap: 18 }}>
                  <Beats beats={c.beats?.part1} label="Clip 1 · 8.0s" />
                  <Beats beats={c.beats?.part2} label="Clip 2 · 8.0s" />
                </div>
                <p className="faint small mono" style={{ margin: '10px 0 0' }}>
                  template: {c.templateId}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card
        title="Creative history"
        subtitle="Concepts you have selected. New concept runs skip these templates for the same category."
        actions={
          recent.length ? (
            <button type="button" className="btn small danger" onClick={onClearRotation}>
              Clear history
            </button>
          ) : null
        }
      >
        {!recent.length ? (
          <div className="empty">No concepts selected yet — your rotation history is empty.</div>
        ) : (
          <div>
            {recent.map((h) => (
              <div className="list-row" key={`${h.templateId}-${h.usedAt}`}>
                <div>
                  <h4>{h.title}</h4>
                  <div className="meta">
                    <span>{h.productName || 'Unnamed product'}</span>
                    <span>·</span>
                    <span>{h.categoryLabel || h.categoryKey}</span>
                    <span>·</span>
                    <span>{formatDate(h.usedAt)}</span>
                  </div>
                </div>
                <Chip title={h.templateId}>{h.templateId}</Chip>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
