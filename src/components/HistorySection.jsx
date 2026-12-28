import { Card, Chip, formatDate } from './ui.jsx';

export default function HistorySection({ products, onLoad, onDelete, onClearAll }) {
  return (
    <Card
      title="7 · Product History"
      subtitle="Every analyzed product identity profile saved on this device. Loading a product restores its profile so you can generate fresh concepts for it."
      actions={
        products.length ? (
          <button type="button" className="btn small danger" onClick={onClearAll}>
            Clear all products
          </button>
        ) : null
      }
    >
      {!products.length ? (
        <div className="empty">No products saved yet. Analyze a product image and save it to build your history.</div>
      ) : (
        <div>
          {products.map((p) => (
            <div className="list-row" key={p.id}>
              <div>
                <h4>{p.productName}</h4>
                <div className="meta">
                  <span>{p.categoryLabel}</span>
                  {p.subcategory ? <span>· {p.subcategory}</span> : null}
                  <span>·</span>
                  <span>{formatDate(p.savedAt || p.createdAt)}</span>
                </div>
                <div className="row" style={{ marginTop: 8 }}>
                  {(p.colors || []).slice(0, 4).map((c) => (
                    <Chip key={c}>{c}</Chip>
                  ))}
                  <Chip>{p.imageFacts?.count || p.imageCount || 0} image(s)</Chip>
                </div>
              </div>
              <div className="row">
                <button type="button" className="btn small" onClick={() => onLoad(p)}>
                  Load profile
                </button>
                <button type="button" className="btn small danger" onClick={() => onDelete(p.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
