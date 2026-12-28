import { useEffect, useState } from 'react';
import { copyText } from '../lib/api.js';

export function Card({ title, subtitle, actions, children, className = '', id }) {
  return (
    <section className={`card ${className}`} id={id}>
      {(title || actions) && (
        <div className="card-head">
          <div>
            {title ? <h2>{title}</h2> : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {actions ? <div className="card-actions">{actions}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}

export function Chip({ children, tone = '', title }) {
  return (
    <span className={`chip ${tone}`} title={title}>
      {children}
    </span>
  );
}

export function Banner({ tone = 'info', title, children }) {
  return (
    <div className={`banner ${tone}`}>
      <div>
        {title ? <strong>{title}</strong> : null}
        {title && children ? ' — ' : null}
        {children}
      </div>
    </div>
  );
}

export function CopyButton({ text, label = 'Copy', onCopied, small = true, disabled, title }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);

  return (
    <button
      type="button"
      className={`btn ${small ? 'small' : ''}`}
      disabled={disabled || !text}
      title={title}
      onClick={async () => {
        try {
          await copyText(text);
          setDone(true);
          if (onCopied) onCopied(label);
        } catch (err) {
          if (onCopied) onCopied(err.message || 'Copy failed');
        }
      }}
    >
      {done ? '✓ Copied' : label}
    </button>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint ? <span className="faint small">{hint}</span> : null}
    </div>
  );
}

export function Spinner() {
  return <span className="spinner" aria-hidden="true" />;
}

export function NeedProfile({ onGoUpload, what = 'this section' }) {
  return (
    <Card title="No product analyzed yet">
      <div className="empty">
        <p>Upload a product image and run the analyzer first so {what} has a Product Identity Profile to work from.</p>
        <button type="button" className="btn primary" onClick={onGoUpload}>
          Go to Product Upload
        </button>
      </div>
    </Card>
  );
}

export function Toast({ message, tone = 'good', onClose }) {
  return (
    <div className={`toast ${tone}`} role="status" aria-live="polite">
      <span>{message}</span>
      <button type="button" className="toast-x" aria-label="Dismiss notification" onClick={onClose}>
        ×
      </button>
    </div>
  );
}

export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}
