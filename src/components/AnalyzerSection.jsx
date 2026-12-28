import { useEffect, useState } from 'react';
import { Card, Chip, Banner, CopyButton } from './ui.jsx';

function ArrayField({ label, hint, values, onChange, placeholder }) {
  const joined = (values || []).join(', ');
  const [text, setText] = useState(joined);

  useEffect(() => {
    setText((values || []).join(', '));
  }, [joined]);

  const commit = () => {
    const list = text
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
    const next = list.join(', ');
    if (next !== joined) onChange(list);
  };

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <input
        type="text"
        value={text}
        placeholder={placeholder || 'comma separated'}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
            e.currentTarget.blur();
          }
        }}
      />
      {hint ? <span className="faint small">{hint}</span> : null}
    </div>
  );
}

export function ProfileSummary({ profile }) {
  if (!profile) return null;
  return (
    <dl className="kv">
      <dt>Product name</dt>
      <dd>
        <span className="value">{profile.productName}</span>
      </dd>
      <dt>Category</dt>
      <dd>
        <span className="value">
          {profile.categoryLabel}
          {profile.subcategory ? ` · ${profile.subcategory}` : ''}
        </span>
      </dd>
      <dt>Colour</dt>
      <dd className="chips">
        {(profile.colors || []).map((c) => (
          <Chip key={c}>{c}</Chip>
        ))}
        {!profile.colors?.length ? <span className="faint">not established</span> : null}
      </dd>
      <dt>Shape / silhouette</dt>
      <dd>
        <span className="value">{profile.shape || <span className="faint">not established</span>}</span>
      </dd>
      <dt>Material</dt>
      <dd>
        <span className="value">{profile.material || <span className="faint">not established</span>}</span>
      </dd>
      <dt>Texture</dt>
      <dd>
        <span className="value">{profile.texture || <span className="faint">not established</span>}</span>
      </dd>
      <dt>Stitching</dt>
      <dd>
        <span className="value">{profile.stitching || <span className="faint">not established</span>}</span>
      </dd>
      <dt>Logos &amp; markings</dt>
      <dd>
        <span className="value">{profile.logos || <span className="faint">none visible / not established</span>}</span>
      </dd>
      <dt>Construction</dt>
      <dd>
        {(profile.construction || []).length ? (
          <ul className="bullets tight">
            {profile.construction.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : (
          <span className="faint">not established</span>
        )}
      </dd>
      <dt>Visible features</dt>
      <dd>
        {(profile.features || []).length ? (
          <ul className="bullets tight">
            {profile.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        ) : (
          <span className="faint">not established</span>
        )}
      </dd>
      <dt>Selling points</dt>
      <dd>
        {(profile.sellingPoints || []).length ? (
          <ul className="bullets tight">
            {profile.sellingPoints.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : (
          <span className="faint">not established</span>
        )}
      </dd>
      <dt>Target audience</dt>
      <dd>
        <div className="chips">
          {(Array.isArray(profile.targetAudience) ? profile.targetAudience : [profile.targetAudience])
            .filter(Boolean)
            .map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          {!profile.targetAudience?.length ? <span className="faint">not established</span> : null}
        </div>
      </dd>
      <dt>Buyer motivations</dt>
      <dd>
        {(profile.buyerMotivations || []).length ? (
          <ul className="bullets tight">
            {profile.buyerMotivations.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        ) : (
          <span className="faint">not established</span>
        )}
      </dd>
    </dl>
  );
}

export default function AnalyzerSection({ profile, onChange, onSave, analysisMeta, catalog, policy, busy, onGenerateConcepts }) {
  if (!profile) {
    return (
      <Card title="2 · Product Analyzer">
        <div className="empty">Upload a product image and run the analyzer to build the Product Identity Profile.</div>
      </Card>
    );
  }

  const set = (patch) => onChange({ ...profile, ...patch });
  const categories = catalog?.categories || [];
  const current = categories.find((c) => c.key === profile.category?.key);
  const needs = profile.needConfirmation || [];

  return (
    <>
      <Card
        title="2 · Product Analyzer"
        subtitle="Review and correct everything the analyzer produced. Your edits become the Product Identity Profile used by every prompt."
        actions={
          <>
            <CopyButton
              label="Copy profile JSON"
              text={JSON.stringify(profile, null, 2)}
              onCopied={() => onSave?.(true)}
            />
            <button type="button" className="btn small primary" onClick={() => onSave?.()} disabled={busy}>
              Save to product history
            </button>
          </>
        }
      >
        {analysisMeta?.aiUsed ? (
          <Banner tone="good" title="AI vision analysis used">
            {analysisMeta.engine?.label} read the uploaded images. {profile.authoritativeSource ? profile.authoritativeSource : ''}
          </Banner>
        ) : (
          <Banner tone="warn" title="Local analysis — no AI vision model">
            {analysisMeta?.aiError ? `${analysisMeta.aiError} ` : ''}
            Fields were built from measured image pixels (dominant colours, dimensions, orientation), your notes, and the category
            playbook. Nothing here is an AI reading of the photo — check each field before generating prompts.
          </Banner>
        )}

        <div className="row" style={{ marginTop: 12 }}>
          <Chip tone="accent">Profile ID {profile.id}</Chip>
          <Chip>
            {profile.imageFacts?.count || 0} reference image{(profile.imageFacts?.count || 0) === 1 ? '' : 's'}
          </Chip>
          {profile.imageFacts?.width ? (
            <Chip>
              {profile.imageFacts.width}×{profile.imageFacts.height}px
            </Chip>
          ) : null}
          {profile.imageFacts?.format ? <Chip>{profile.imageFacts.format}</Chip> : null}
          {needs.length ? <Chip tone="warn">{needs.length} to confirm</Chip> : <Chip tone="good">profile complete</Chip>}
        </div>
      </Card>

      <Card title="Edit the Product Identity Profile">
        <div className="grid-2">
          <div className="field">
            <span className="field-label">Product name</span>
            <input type="text" value={profile.productName || ''} onChange={(e) => set({ productName: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Category (drives movement policy)</span>
            <select
              value={profile.category?.key || 'other'}
              onChange={(e) => {
                const found = categories.find((c) => c.key === e.target.value);
                set({
                  category: { key: e.target.value, label: found?.label || 'Other' },
                  categoryLabel: found?.label || 'Other'
                });
              }}
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
              {!categories.some((c) => c.key === profile.category?.key) ? (
                <option value={profile.category?.key || 'other'}>{profile.categoryLabel || 'Other'}</option>
              ) : null}
            </select>
          </div>
          <div className="field">
            <span className="field-label">Subcategory</span>
            <input
              type="text"
              value={profile.subcategory || ''}
              list="subcategory-options"
              onChange={(e) => set({ subcategory: e.target.value })}
            />
            <datalist id="subcategory-options">
              {(current?.subcategories || []).map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
          <ArrayField
            label="Colours"
            hint="Comma separated, e.g. off-white, tan gum sole"
            values={profile.colors}
            onChange={(colors) => set({ colors })}
          />
          <div className="field">
            <span className="field-label">Shape / silhouette</span>
            <input type="text" value={profile.shape || ''} onChange={(e) => set({ shape: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Material</span>
            <input type="text" value={profile.material || ''} onChange={(e) => set({ material: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Texture</span>
            <input type="text" value={profile.texture || ''} onChange={(e) => set({ texture: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Stitching</span>
            <input type="text" value={profile.stitching || ''} onChange={(e) => set({ stitching: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Logos &amp; markings</span>
            <input type="text" value={profile.logos || ''} onChange={(e) => set({ logos: e.target.value })} />
          </div>
          <div className="field">
            <span className="field-label">Target audience</span>
            <input
              type="text"
              value={Array.isArray(profile.targetAudience) ? profile.targetAudience.join(', ') : profile.targetAudience || ''}
              onChange={(e) =>
                set({ targetAudience: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })
              }
            />
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: 14 }}>
          <ArrayField
            label="Construction"
            hint="Comma separated, e.g. stitched panelling, padded ankle collar"
            values={profile.construction}
            onChange={(construction) => set({ construction })}
          />
          <ArrayField
            label="Visible features"
            hint="Only what is visible in the photo or that you noted"
            values={profile.features}
            onChange={(features) => set({ features })}
          />
          <ArrayField
            label="Selling points"
            values={profile.sellingPoints}
            onChange={(sellingPoints) => set({ sellingPoints })}
          />
          <ArrayField
            label="Buyer motivations"
            values={profile.buyerMotivations}
            onChange={(buyerMotivations) => set({ buyerMotivations })}
          />
        </div>
      </Card>

      {needs.length > 0 && (
        <Card title="Fields that still need your confirmation">
          <Banner tone="warn" title={`${needs.length} item${needs.length === 1 ? '' : 's'} not established from the source`}>
            These could not be established from the uploaded image and your notes. Fill them in above so the identity lock and prompts
            stay accurate — the lock will never guess these attributes.
          </Banner>
          <ul className="bullets" style={{ marginTop: 10 }}>
            {needs.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </Card>
      )}

      <Card
        title="Product Identity Profile preview"
        subtitle="This is the exact profile handed to the prompt generator and the identity lock engine."
        actions={
          <button type="button" className="btn small primary" onClick={onGenerateConcepts} disabled={busy}>
            Continue to creative concepts →
          </button>
        }
      >
        <ProfileSummary profile={profile} />
      </Card>

      {policy ? (
        <Card title={`Product Movement Policy · ${policy.categoryLabel}`} subtitle="Derived from the category, applied to every storyboard beat.">
          <div className="grid-2">
            <div>
              <div className="field-label" style={{ marginBottom: 8 }}>
                Allowed / required
              </div>
              <ul className="rule-list allow">
                {(policy.allowed || []).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <div className="field-label" style={{ marginBottom: 8 }}>
                Never allowed
              </div>
              <ul className="rule-list">
                {(policy.forbidden || []).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
          {policy.handling ? (
            <p className="muted small" style={{ marginBottom: 0 }}>
              <strong>Handling:</strong> {policy.handling}
            </p>
          ) : null}
        </Card>
      ) : null}
    </>
  );
}
