import { Card, Chip, Banner } from './ui.jsx';

export const MODES = [
  {
    key: 'A',
    name: 'Faceless POV Showcase',
    tag: 'No dialogue',
    blurb: 'Silent, hands-only product demonstration that opens on your uploaded product image.',
    bullets: ['No dialogue, no voiceover', 'Hands only, faceless', 'Product-focused demo', 'Slow, natural, controlled motion']
  },
  {
    key: 'B',
    name: 'Filipino Affiliate Ad',
    tag: 'Exactly 16s · 2 × 8s',
    blurb: 'Natural Filipino / Taglish voiceover with a strong hook, product pitch and closing CTA.',
    bullets: ['Two 8-second clips = 16.0s total', 'Taglish or Filipino voiceover', 'Hook, pitch, CTA timing', 'Faceless hands-only demo']
  },
  {
    key: 'C',
    name: 'AI Creative Concepts',
    tag: 'Silent POV',
    blurb: 'Unique silent POV concepts that rotate away from recently generated sequences.',
    bullets: ['Avoids recent creative sequences', 'Quality-detail demonstrations', 'Product-specific new angles', 'Physically plausible motion']
  }
];

export function modeName(key) {
  const found = MODES.find((m) => m.key === key);
  return found ? found.name : key;
}

export default function ModeSection({ mode, setMode, profile }) {
  return (
    <>
      <Card
        title="Advertising Mode Selector"
        subtitle="Pick the format for this product. The mode drives the storyboard, the audio track and the total runtime."
      >
        <div className="mode-grid">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              className={`mode-card ${mode === m.key ? 'active' : ''}`}
              onClick={() => setMode(m.key)}
              aria-pressed={mode === m.key}
            >
              <Chip tone={mode === m.key ? 'accent' : ''}>Mode {m.key}</Chip>
              <h3>{m.name}</h3>
              <p>{m.blurb}</p>
              <ul>
                {m.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </button>
          ))}
        </div>
      </Card>

      <Card title="What this mode will produce">
        <div className="stack-sm small">
          <div className="row">
            <Chip tone="accent">Selected: Mode {mode}</Chip>
            <Chip>{modeName(mode)}</Chip>
            <Chip tone={mode === 'B' ? 'good' : ''}>
              {mode === 'B' ? '16.0 seconds total · two 8s clips' : 'Two 8s clips · silent'}
            </Chip>
          </div>
          {mode === 'A' && (
            <p className="muted" style={{ margin: 0 }}>
              Clip 1 opens from the uploaded product reference and establishes the environment. Clip 2 continues from the extracted
              final frame of Clip 1. Hands only, no voiceover, no on-screen text to read aloud.
            </p>
          )}
          {mode === 'B' && (
            <p className="muted" style={{ margin: 0 }}>
              A Filipino or Taglish voiceover is timed per clip: the hook lands inside the first two seconds of Clip 1, the product
              pitch fills the middle, and the call to action closes Clip 2 — so the whole ad is exactly 16.0 seconds.
            </p>
          )}
          {mode === 'C' && (
            <p className="muted" style={{ margin: 0 }}>
              Silent POV concepts are rotated against your creative history so the same demonstration is not repeated. Each concept
              shows visible quality details rather than inventing features.
            </p>
          )}
          {profile ? (
            <p className="faint small" style={{ margin: 0 }}>
              Product: {profile.productName} · {profile.categoryLabel}
            </p>
          ) : (
            <Banner tone="warn">No product analyzed yet. You can choose a mode now and analyze a product afterwards.</Banner>
          )}
        </div>
      </Card>
    </>
  );
}
