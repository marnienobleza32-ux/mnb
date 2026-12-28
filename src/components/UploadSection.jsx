import { useRef, useState } from 'react';
import { Card, Chip, Banner, Spinner, Field } from './ui.jsx';

export default function UploadSection({
  images,
  onAddFiles,
  onRemoveImage,
  onClearImages,
  hint,
  setHint,
  notes,
  setNotes,
  onAnalyze,
  busy,
  engine,
  error,
  onGoAnalyzer,
  hasProfile
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const pick = () => inputRef.current && inputRef.current.click();

  return (
    <>
      <Card
        title="1 · Product Upload"
        subtitle="Upload one or more product reference photos. These images stay the authoritative source for how the product looks — every prompt is locked to them."
        actions={
          hasProfile ? (
            <button type="button" className="btn small ghost" onClick={onGoAnalyzer}>
              View product profile →
            </button>
          ) : null
        }
      >
        <div
          className={`dropzone ${dragging ? 'drag' : ''}`}
          onClick={pick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              pick();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            onAddFiles(Array.from(e.dataTransfer?.files || []));
          }}
          role="button"
          tabIndex={0}
          aria-label="Upload product reference images"
        >
          <h3>Drop product photos here, or click to choose</h3>
          <p>JPG, PNG or WebP · up to 4 images · processed and downscaled in your browser</p>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              onAddFiles(Array.from(e.target.files || []));
              e.target.value = '';
            }}
          />
        </div>

        {images.length > 0 && (
          <div className="thumbs">
            {images.map((img) => (
              <div className="thumb" key={img.id}>
                <img src={img.dataUrl} alt={img.name} />
                <button type="button" onClick={() => onRemoveImage(img.id)} aria-label={`Remove ${img.name}`} title="Remove">
                  ×
                </button>
                <div className="cap" title={img.name}>
                  {img.name}
                </div>
              </div>
            ))}
            <div className="thumb" style={{ display: 'grid', placeItems: 'center' }}>
              <button type="button" className="btn small ghost" style={{ position: 'static', width: 'auto', height: 'auto' }} onClick={onClearImages}>
                Clear all
              </button>
            </div>
          </div>
        )}

        <div className="grid-2" style={{ marginTop: 16 }}>
          <Field label="Product hint (optional)" hint="What is it? e.g. “white high-cut running shoes, men’s”">
            <input
              type="text"
              value={hint}
              maxLength={200}
              placeholder="e.g. beige canvas tote bag with front pocket"
              onChange={(e) => setHint(e.target.value)}
            />
          </Field>
          <Field label="Your notes about this product (optional)" hint="Anything you know that the photo cannot show — size, variants, bundle, price point.">
            <textarea
              value={notes}
              maxLength={2000}
              placeholder="e.g. 3 sizes, water-resistant nylon, front zip pocket, comes with dust bag"
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
        </div>

        <div className="row" style={{ marginTop: 14 }}>
          <button type="button" className="btn primary" disabled={!images.length || busy} onClick={onAnalyze}>
            {busy ? <Spinner /> : null}
            {busy ? 'Analyzing…' : 'Analyze product images'}
          </button>
          {engine ? <Chip tone={engine.aiEnabled ? 'good' : 'warn'}>{engine.label}</Chip> : null}
        </div>

        {error ? (
          <div style={{ marginTop: 12 }}>
            <Banner tone="bad" title="Analysis failed">
              {error}
            </Banner>
          </div>
        ) : null}
      </Card>

      {engine && !engine.aiEnabled ? (
        <Card title="Running on the built-in local engine">
          <Banner tone="warn" title="No AI model connected">
            {engine.detail}
          </Banner>
          <p className="faint small" style={{ marginBottom: 0 }}>
            To add AI vision analysis, set <code>GOOGLE_AI_STUDIO_API_KEY</code> (Google AI Studio) or{' '}
            <code>LOCAL_AI_BASE_URL</code> (Ollama / llama.cpp / LM Studio) in Settings → Environment variables. Everything else in this
            app works without a key.
          </p>
        </Card>
      ) : null}
    </>
  );
}
