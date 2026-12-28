import { useState } from 'react';
import { Card, Chip, Banner, CopyButton, Spinner, NeedProfile } from './ui.jsx';
import { downloadJson } from '../lib/api.js';
import { modeName } from './ModeSection.jsx';

export default function PromptsSection({ profile, mode, concept, prompts, onBuild, busy, error, onCopied, onSeo, onSaveProject }) {
  const [clip, setClip] = useState('1');
  const [view, setView] = useState('json');

  if (!profile) return <NeedProfile onGoUpload={onBuild} what="the JSON prompt generator" />;

  const part = clip === '1' ? prompts?.part1 : prompts?.part2;
  const jsonText = part ? JSON.stringify(part, null, 2) : '';
  const flowText = prompts ? prompts.flowPrompts?.[clip === '1' ? 'part1' : 'part2'] || '' : '';
  const voiceover = prompts?.voiceover;

  return (
    <>
      <Card
        title="5 · JSON Prompt Generator · Google Flow Omni Flash 1.2"
        subtitle="Two separate 8-second prompts. Part 2 is fed with the original product image plus the extracted final frame of Part 1, so the scene, lighting, hands, camera and product identity continue."
        actions={
          <>
            <button type="button" className="btn small primary" onClick={onBuild} disabled={busy}>
              {busy ? <Spinner /> : null}
              {prompts ? 'Regenerate prompts' : 'Generate prompts'}
            </button>
            {prompts ? (
              <button type="button" className="btn small" onClick={() => downloadJson(`flow-prompts-${mode}-${clip === '1' ? 'part1' : 'part2'}.json`, part)}>
                Download JSON
              </button>
            ) : null}
          </>
        }
      >
        <div className="row">
          <Chip tone="accent">Mode {mode} · {modeName(mode)}</Chip>
          {concept ? <Chip>Concept: {concept.title}</Chip> : null}
          <Chip tone={mode === 'B' ? 'good' : ''}>{mode === 'B' ? '16.0s total · 2 × 8.0s clips' : '2 × 8.0s clips'}</Chip>
          {prompts?.movementPolicy ? <Chip>{prompts.movementPolicy.categoryLabel} movement policy applied</Chip> : null}
        </div>

        {!concept ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="warn" title="No concept selected">
              Go to Creative Concepts and generate a concept first — the storyboard and voiceover are built from it.
            </Banner>
          </div>
        ) : null}

        {error ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="bad" title="Prompt generation failed">
              {error}
            </Banner>
          </div>
        ) : null}

        {prompts ? (
          <>
            <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
              <div className="subtabs" role="tablist" aria-label="Clip">
                <button type="button" className={`subtab ${clip === '1' ? 'active' : ''}`} onClick={() => setClip('1')} role="tab" aria-selected={clip === '1'}>
                  Clip 1 · 8s
                </button>
                <button type="button" className={`subtab ${clip === '2' ? 'active' : ''}`} onClick={() => setClip('2')} role="tab" aria-selected={clip === '2'}>
                  Clip 2 · 8s
                </button>
              </div>
              <div className="subtabs" role="tablist" aria-label="Format">
                <button type="button" className={`subtab ${view === 'json' ? 'active' : ''}`} onClick={() => setView('json')} role="tab" aria-selected={view === 'json'}>
                  JSON
                </button>
                <button type="button" className={`subtab ${view === 'flow' ? 'active' : ''}`} onClick={() => setView('flow')} role="tab" aria-selected={view === 'flow'}>
                  Flow prompt
                </button>
              </div>
            </div>

            <div className="row" style={{ margin: '12px 0 14px' }}>
              <CopyButton label={`Copy JSON · Clip ${clip}`} text={jsonText} onCopied={onCopied} small={false} />
              <CopyButton label={`Copy Flow prompt · Clip ${clip}`} text={flowText} onCopied={onCopied} small={false} />
              {clip === '1' ? (
                <span className="faint small">
                  Clip 1 starts from your uploaded product reference. Export Clip 1’s final frame to feed Clip 2.
                </span>
              ) : (
                <span className="faint small">
                  Clip 2 needs the original product image + Clip 1’s extracted final frame.
                </span>
              )}
            </div>

            {view === 'json' ? (
              <pre className="code">{jsonText}</pre>
            ) : (
              <pre className="flow">{flowText}</pre>
            )}
          </>
        ) : (
          <div className="empty" style={{ marginTop: 14 }}>
            No prompts generated yet. Build them from the selected concept; you will get both parts, JSON and copy-ready Flow text.
          </div>
        )}
      </Card>

      {prompts && mode === 'B' && voiceover ? (
        <Card
          title="Filipino / Taglish voiceover script · exactly 16.0 seconds"
          subtitle={voiceover.delivery}
          actions={
            <CopyButton
              label="Copy voiceover"
              text={[
                'CLIP 1 (8.0s)',
                ...(voiceover.clip1?.lines || []),
                '',
                'CLIP 2 (8.0s)',
                ...(voiceover.clip2?.lines || [])
              ].join('\n')}
              onCopied={onCopied}
            />
          }
        >
          <div className="grid-2">
            <div>
              <div className="field-label" style={{ marginBottom: 6 }}>
                Clip 1 · {voiceover.clip1?.word_count} words · ~{voiceover.clip1?.estimated_seconds}s
              </div>
              <ul className="bullets">
                {(voiceover.clip1?.lines || []).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="field-label" style={{ marginBottom: 6 }}>
                Clip 2 · {voiceover.clip2?.word_count} words · ~{voiceover.clip2?.estimated_seconds}s
              </div>
              <ul className="bullets">
                {(voiceover.clip2?.lines || []).map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="faint small" style={{ marginTop: 10 }}>
            {voiceover.pacing_assumption} Total ad length: {voiceover.total_seconds}.0 seconds (two 8-second clips).
          </p>
          {(voiceover.advisories || []).length ? (
            <div style={{ marginTop: 10 }}>
              <Banner tone="warn" title="Timing advisory">
                <ul className="bullets" style={{ marginTop: 4 }}>
                  {voiceover.advisories.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </Banner>
            </div>
          ) : null}
        </Card>
      ) : null}

      {prompts ? (
        <Card title="Next steps">
          <div className="row">
            <button type="button" className="btn" onClick={onSeo}>
              Run SEO &amp; hashtag analyzer →
            </button>
            <button type="button" className="btn" onClick={onSaveProject}>
              Save project
            </button>
            <span className="faint small">Export both clips, keep the JSON with the uploaded reference image for your records.</span>
          </div>
        </Card>
      ) : null}
    </>
  );
}
