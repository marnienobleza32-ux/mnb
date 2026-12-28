import { Card, Chip, Banner, CopyButton, Spinner, NeedProfile, formatDate } from './ui.jsx';
import { downloadJson } from '../lib/api.js';

function KeywordGroup({ title, note, items, renderTerm }) {
  if (!items?.length) return null;
  return (
    <div className="kw-group">
      <h4>
        {title} <Chip>{items.length}</Chip>
      </h4>
      {note ? <p className="faint small" style={{ margin: '0 0 8px' }}>{note}</p> : null}
      <div className="chips">
        {items.map((item, i) => {
          const term = renderTerm(item);
          return (
            <span className="kw" key={`${term}-${i}`} title={item.intent || item.stage || ''}>
              {term}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function SeoSection({ profile, seo, onRun, busy, includeTrends, setIncludeTrends, error, onCopied, onGoUpload }) {
  if (!profile) return <NeedProfile onGoUpload={onGoUpload} what="SEO and hashtag research" />;

  const trends = seo?.trendSignals;

  return (
    <>
      <Card
        title="6 · SEO & Hashtag Analyzer · TikTok Shop PH + Shopee PH"
        subtitle="Suggestions for product keywords, Filipino / Taglish search phrases, buyer intent and platform in-app searches. Generated ideas are always labeled as generated; only the trend block claims to be sourced."
        actions={
          <>
            <label className="row small muted" style={{ gap: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={includeTrends} onChange={(e) => setIncludeTrends(e.target.checked)} />
              Try live Google Trends PH lookup
            </label>
            <button type="button" className="btn small primary" onClick={onRun} disabled={busy}>
              {busy ? <Spinner /> : null}
              {seo ? 'Refresh research' : 'Run SEO analyzer'}
            </button>
            {seo ? (
              <button type="button" className="btn small" onClick={() => downloadJson(`seo-${profile.productName || 'product'}.json`, seo)}>
                Export JSON
              </button>
            ) : null}
          </>
        }
      >
        {error ? (
          <Banner tone="bad" title="SEO research failed">
            {error}
          </Banner>
        ) : null}

        {seo ? (
          <>
            <div className="row">
              <Chip tone="accent">{seo.originLabel}</Chip>
              <Chip>{seo.platformFocus?.join(' · ')}</Chip>
              <Chip>Max {seo.hashtagLimit} hashtags</Chip>
            </div>
            <p className="faint small" style={{ marginTop: 10 }}>
              {seo.disclaimer}
            </p>

            <div style={{ marginTop: 14 }}>
              <div className="field-label" style={{ marginBottom: 8 }}>
                Hashtags ({seo.hashtags?.length || 0} of max {seo.hashtagLimit})
              </div>
              <div className="chips">
                {(seo.hashtags || []).map((h) => (
                  <span className="kw" key={h.tag} title={h.rationale}>
                    <strong>{h.tag}</strong>
                    <CopyButton label="copy" text={h.tag} onCopied={onCopied} />
                  </span>
                ))}
              </div>
              <div className="row" style={{ marginTop: 10 }}>
                <CopyButton
                  label="Copy all hashtags"
                  text={(seo.hashtags || []).map((h) => h.tag).join(' ')}
                  onCopied={onCopied}
                  small={false}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="empty" style={{ marginTop: 12 }}>
            Run the analyzer to get keyword suggestions and up to five hashtags for {profile.productName}.
          </div>
        )}
      </Card>

      {seo ? (
        <Card title="Keyword suggestions" subtitle="Every keyword below is labeled with the engine that produced it. No search volume, ranking or difficulty numbers are shown because none were sourced.">
          <KeywordGroup title="Product-specific keywords" items={seo.productKeywords} renderTerm={(i) => i.term} />
          <KeywordGroup
            title="Filipino / Taglish search phrases"
            note="Code-switched phrases Filipino shoppers actually type, e.g. “sapatos pang-lakad”. Suggested, not measured."
            items={seo.filipinoTaglish}
            renderTerm={(i) => i.term}
          />
          <KeywordGroup title="TikTok search suggestions" items={seo.tiktokSearch} renderTerm={(i) => i.term} />
          <KeywordGroup title="Shopee search suggestions" items={seo.shopeeSearch} renderTerm={(i) => i.term} />
          <KeywordGroup title="Related product search terms" items={seo.relatedTerms} renderTerm={(i) => i.term} />

          <div className="kw-group">
            <h4>
              Buyer search intent <Chip>{seo.buyerIntent?.length || 0}</Chip>
            </h4>
            <ul className="bullets">
              {(seo.buyerIntent || []).map((b, i) => (
                <li key={`${b.intent}-${i}`}>
                  <strong>{b.stage}</strong> — {b.intent}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      ) : null}

      {seo ? (
        <Card
          title="Trend signals (sourced live data only)"
          subtitle={trends?.source || 'Google Trends daily trending searches — Philippines (geo=PH)'}
          actions={trends?.url ? <a className="btn small ghost" href={trends.url} target="_blank" rel="noreferrer">Open feed ↗</a> : null}
        >
          {trends?.available ? (
            <>
              <div className="row">
                <Chip tone="good">Sourced live data</Chip>
                <Chip>Fetched {formatDate(trends.fetchedAt)}</Chip>
                <Chip tone={(trends.matched || []).length ? 'accent' : ''}>
                  {(trends.matched || []).length} product match{(trends.matched || []).length === 1 ? '' : 'es'}
                </Chip>
              </div>
              <p className="faint small" style={{ marginTop: 10 }}>
                National trending searches for the Philippines right now. A match means a trending topic shares words with this product
                category — it is not a ranking for this product, and no volume is estimated beyond what the feed published.
              </p>
              {(trends.matched || []).length ? (
                <ul className="bullets" style={{ marginTop: 8 }}>
                  {trends.matched.map((m) => (
                    <li key={m.title}>
                      <strong>{m.title}</strong>
                      {m.approxTraffic ? ` — feed reports ~${m.approxTraffic}` : ''}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted small" style={{ marginTop: 8 }}>
                  No current national trending topic matched this product’s tokens. That means no signal right now — not that the product
                  is untrending.
                </p>
              )}
              <details style={{ marginTop: 10 }}>
                <summary className="small muted" style={{ cursor: 'pointer' }}>
                  Show all {trends.items?.length || 0} trending items from the feed
                </summary>
                <ul className="bullets" style={{ marginTop: 8 }}>
                  {(trends.items || []).map((m) => (
                    <li key={m.title}>
                      {m.title}
                      {m.approxTraffic ? ` — ~${m.approxTraffic}` : ''}
                    </li>
                  ))}
                </ul>
              </details>
            </>
          ) : (
            <Banner tone="warn" title="No trend data retrieved">
              {trends?.reason || 'Trend lookup did not run.'} Nothing is shown instead of guessed trend data — the keyword and hashtag
              suggestions above are labeled ideas, not live trends.
            </Banner>
          )}
        </Card>
      ) : null}
    </>
  );
}
