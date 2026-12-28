import { Card, Chip, formatDate } from './ui.jsx';
import { modeName } from './ModeSection.jsx';

export default function ProjectsSection({
  projects,
  onSaveCurrent,
  onLoad,
  onDelete,
  onExport,
  onClearAll,
  canSave,
  projectName,
  setProjectName
}) {
  return (
    <>
      <Card
        title="8 · Saved Projects"
        subtitle="Save the whole workspace — product profile, mode, concept, both prompts and SEO research — and export it as a JSON file."
      >
        <div className="field-row">
          <input
            type="text"
            value={projectName}
            maxLength={80}
            placeholder="Project name (e.g. beige tote bag · launch week)"
            style={{ flex: 1, minWidth: 220 }}
            onChange={(e) => setProjectName(e.target.value)}
          />
          <button type="button" className="btn primary" onClick={onSaveCurrent} disabled={!canSave}>
            Save project
          </button>
        </div>
        {!canSave ? (
          <p className="faint small" style={{ marginBottom: 0 }}>
            Analyze a product first so there is something to save.
          </p>
        ) : null}
      </Card>

      <Card
        title="Project files"
        subtitle="Exports contain the full JSON package: profile, active mode, concept, Part 1 and Part 2 prompts, Flow prompts and SEO results."
        actions={
          projects.length ? (
            <button type="button" className="btn small danger" onClick={onClearAll}>
              Clear all projects
            </button>
          ) : null
        }
      >
        {!projects.length ? (
          <div className="empty">No saved projects yet.</div>
        ) : (
          <div>
            {projects.map((p) => (
              <div className="list-row" key={p.id}>
                <div>
                  <h4>{p.name}</h4>
                  <div className="meta">
                    <span>{p.profile?.productName || 'Unnamed product'}</span>
                    <span>·</span>
                    <span>Mode {p.mode} · {modeName(p.mode)}</span>
                    <span>·</span>
                    <span>{formatDate(p.savedAt)}</span>
                  </div>
                  <div className="row" style={{ marginTop: 8 }}>
                    {p.prompts ? <Chip tone="good">2 clip prompts</Chip> : <Chip>no prompts</Chip>}
                    {p.seo ? <Chip tone="good">SEO ready</Chip> : <Chip>no SEO</Chip>}
                    {p.concept ? <Chip>{p.concept.title}</Chip> : null}
                  </div>
                </div>
                <div className="row">
                  <button type="button" className="btn small" onClick={() => onLoad(p)}>
                    Load
                  </button>
                  <button type="button" className="btn small" onClick={() => onExport(p)}>
                    Export JSON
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
    </>
  );
}
