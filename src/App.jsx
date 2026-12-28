import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, downloadJson } from './lib/api.js';
import { prepareImages, IMAGE_LIMITS } from './lib/imageFacts.js';
import { loadStore, saveStore } from './lib/storage.js';
import { Banner, Toast } from './components/ui.jsx';
import UploadSection from './components/UploadSection.jsx';
import AnalyzerSection from './components/AnalyzerSection.jsx';
import ModeSection, { MODES, modeName } from './components/ModeSection.jsx';
import ConceptsSection from './components/ConceptsSection.jsx';
import PromptsSection from './components/PromptsSection.jsx';
import SeoSection from './components/SeoSection.jsx';
import HistorySection from './components/HistorySection.jsx';
import ProjectsSection from './components/ProjectsSection.jsx';

const SECTIONS = [
  { id: 'upload', label: '1 · Upload' },
  { id: 'analyzer', label: '2 · Analyzer' },
  { id: 'mode', label: '3 · Mode' },
  { id: 'concepts', label: '4 · Concepts' },
  { id: 'prompts', label: '5 · Prompts' },
  { id: 'seo', label: '6 · SEO' },
  { id: 'history', label: '7 · History' },
  { id: 'projects', label: '8 · Projects' }
];

const emptyDraft = {
  images: [],
  hint: '',
  notes: '',
  profile: null,
  mode: 'A',
  concepts: [],
  concept: null,
  conceptMeta: null,
  analysisMeta: null,
  prompts: null,
  seo: null,
  projectName: ''
};

export default function App() {
  const [draft, setDraft] = useState(() => ({ ...emptyDraft, ...(loadStore('draft', {}) || {}) }));
  const [engine, setEngine] = useState(null);
  const [catalog, setCatalog] = useState(null);
  const [products, setProducts] = useState(() => loadStore('products', []) || []);
  const [projects, setProjects] = useState(() => loadStore('projects', []) || []);
  const [rotation, setRotation] = useState(() => loadStore('history', []) || []);
  const [includeTrends, setIncludeTrends] = useState(true);
  const [busy, setBusy] = useState({ analyze: false, concepts: false, prompts: false, seo: false });
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [bootError, setBootError] = useState(null);
  const toastTimer = useRef(null);
  const mainRef = useRef(null);

  const patch = useCallback((next) => setDraft((d) => ({ ...d, ...next })), []);

  const notify = useCallback((message, tone = 'good') => {
    setToast({ message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    let alive = true;
    api
      .engine()
      .then((e) => alive && setEngine(e))
      .catch((err) => alive && setBootError(err.message));
    api
      .catalog()
      .then((c) => alive && setCatalog(c))
      .catch(() => {
        /* catalog is only needed for the analyzer dropdown + movement policy; the engine pill reports connectivity */
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    saveStore('draft', draft);
  }, [draft]);
  useEffect(() => {
    saveStore('products', products);
  }, [products]);
  useEffect(() => {
    saveStore('projects', projects);
  }, [projects]);
  useEffect(() => {
    saveStore('history', rotation);
  }, [rotation]);

  const setBusyKey = (key, value) => setBusy((b) => ({ ...b, [key]: value }));
  const setErr = (key, value) => setErrors((e) => ({ ...e, [key]: value }));

  /* ---------------- upload ---------------- */

  const addFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
      if (!files.length) {
        notify('Only image files can be uploaded.', 'warn');
        return;
      }
      const room = IMAGE_LIMITS.maxFiles - draft.images.length;
      if (room <= 0) {
        notify(`You can attach up to ${IMAGE_LIMITS.maxFiles} reference images.`, 'warn');
        return;
      }
      try {
        const next = await prepareImages(files.slice(0, room));
        if (next.length) {
          patch({ images: [...draft.images, ...next] });
          notify(`${next.length} image${next.length > 1 ? 's' : ''} attached.`);
        }
      } catch (err) {
        notify(`Could not read image: ${err.message}`, 'bad');
      }
    },
    [draft.images, notify, patch]
  );

  const removeImage = (id) => patch({ images: draft.images.filter((i) => i.id !== id) });
  const clearImages = () => patch({ images: [] });

  /* ---------------- analyze ---------------- */

  const analyze = async () => {
    if (!draft.images.length && !draft.hint.trim() && !draft.notes.trim()) {
      notify('Attach at least one product image, or describe the product in the hint field.', 'warn');
      return;
    }
    setBusyKey('analyze', true);
    setErr('analyze', null);
    try {
      const payload = {
        images: draft.images.map((i) => ({
          dataUrl: i.dataUrl,
          mimeType: 'image/jpeg',
          name: i.name,
          facts: i.facts,
          width: i.facts?.width,
          height: i.facts?.height
        })),
        hint: draft.hint,
        notes: draft.notes
      };
      const result = await api.analyze(payload);
      const profile = { ...result.profile, id: result.profile.id || `p_${Date.now().toString(36)}`, createdAt: new Date().toISOString() };
      patch({
        profile,
        analysisMeta: {
          aiUsed: Boolean(result.aiUsed),
          engine: result.engine || null,
          aiError: result.aiError || null
        },
        concepts: [],
        concept: null,
        prompts: null,
        seo: null
      });
      if (result.aiError) notify(`AI vision unavailable — built the profile locally instead. ${result.aiError}`, 'warn');
      else notify(result.aiUsed ? 'Product profile built with AI vision.' : 'Product profile built with the local engine.');
    } catch (err) {
      setErr('analyze', err.message);
    } finally {
      setBusyKey('analyze', false);
    }
  };

  const updateProfile = useCallback(
    (patchObj) => {
      setDraft((d) => (d.profile ? { ...d, profile: { ...d.profile, ...patchObj }, prompts: null } : d));
    },
    []
  );

  const saveProduct = () => {
    if (!draft.profile) return;
    const saved = {
      ...draft.profile,
      analysisMeta: draft.analysisMeta || null,
      savedAt: new Date().toISOString()
    };
    setProducts((list) => [saved, ...list.filter((p) => p.id !== saved.id)].slice(0, 40));
    notify('Product identity profile saved to history.');
  };

  const loadProduct = (product) => {
    patch({
      profile: product,
      analysisMeta: product.analysisMeta || null,
      concepts: [],
      concept: null,
      prompts: null,
      seo: null
    });
    notify(`Loaded profile: ${product.productName}`);
    scrollTo('analyzer');
  };

  /* ---------------- concepts ---------------- */

  const generateConcepts = async (opts = {}) => {
    if (!draft.profile) {
      notify('Analyze a product first.', 'warn');
      return;
    }
    setBusyKey('concepts', true);
    setErr('concepts', null);
    try {
      const recent = rotation.filter((r) => r.categoryKey === draft.profile.category?.key);
      const result = await api.concepts({
        profile: draft.profile,
        recentTemplateIds: (opts.ignoreHistory ? [] : recent.map((r) => r.templateId)).filter(Boolean),
        recentTitles: (opts.ignoreHistory ? [] : recent.map((r) => r.title)).filter(Boolean),
        count: opts.count || 4,
        seed: opts.ignoreHistory ? undefined : undefined
      });
      const concepts = result.concepts || [];
      const existing = Array.isArray(draft.concepts) ? draft.concepts : [];
      const takenIds = new Set(existing.map((c) => c.templateId));
      const fresh = opts.append ? concepts.filter((c) => !takenIds.has(c.templateId)) : concepts;
      const updated = opts.append ? [...existing, ...fresh] : concepts;
      const pick = opts.append ? draft.concept || fresh[0] || null : fresh[0] || null;
      patch({
        concepts: updated,
        concept: pick,
        conceptMeta: {
          source: result.source,
          avoided: result.avoided,
          usedFallback: result.usedFallback,
          aiError: result.aiError || null,
          aiUsed: Boolean(result.aiUsed),
          aiNotUsedReason: result.aiNotUsedReason || null
        },
        prompts: null
      });
      if (opts.append && !fresh.length) {
        notify('No new unused concepts for this category — clear the rotation history to start over.', 'warn');
      } else if (result.usedFallback && result.aiError) {
        notify(`Concept model unavailable — rotated local concepts instead. ${result.aiError}`, 'warn');
      } else {
        notify(`${fresh.length} new concept${fresh.length === 1 ? '' : 's'} generated${result.avoided ? ' with recent sequences avoided' : ''}.`);
      }
    } catch (err) {
      setErr('concepts', err.message);
    } finally {
      setBusyKey('concepts', false);
    }
  };

  const selectConcept = (concept) => {
    patch({ concept, prompts: null });
    const entry = {
      templateId: concept.templateId,
      title: concept.title,
      categoryKey: draft.profile?.category?.key || 'unspecified',
      categoryLabel: draft.profile?.categoryLabel || 'Unspecified',
      productName: draft.profile?.productName || '',
      usedAt: new Date().toISOString(),
      scope: concept.scope || 'universal'
    };
    setRotation((list) => [entry, ...list.filter((r) => !(r.templateId === entry.templateId && r.productName === entry.productName))].slice(0, 80));
  };

  const clearRotation = () => {
    setRotation([]);
    notify('Creative rotation history cleared.');
  };

  /* ---------------- prompts ---------------- */

  const buildPrompts = async () => {
    if (!draft.profile || !draft.concept) {
      notify('Pick a concept first so prompts can be built from it.', 'warn');
      return;
    }
    setBusyKey('prompts', true);
    setErr('prompts', null);
    try {
      const result = await api.prompts({ profile: draft.profile, concept: draft.concept, mode: draft.mode });
      patch({ prompts: result });
      notify('Both 8-second prompts are ready.');
    } catch (err) {
      setErr('prompts', err.message);
    } finally {
      setBusyKey('prompts', false);
    }
  };

  /* ---------------- seo ---------------- */

  const runSeo = async () => {
    if (!draft.profile) {
      notify('Analyze a product first.', 'warn');
      return;
    }
    setBusyKey('seo', true);
    setErr('seo', null);
    try {
      const result = await api.seo({ profile: draft.profile, includeTrends });
      patch({ seo: result });
      const t = result.trendSignals;
      if (includeTrends && t && !t.available) notify(`Keyword research ready. No live trend data: ${t.reason}`, 'warn');
      else if (includeTrends && t?.available) notify('SEO research ready, including live Google Trends PH data.');
      else notify('SEO research ready (keyword suggestions only, no live trend lookup).');
    } catch (err) {
      setErr('seo', err.message);
    } finally {
      setBusyKey('seo', false);
    }
  };

  /* ---------------- projects ---------------- */

  const saveProject = () => {
    if (!draft.profile) return;
    const name = (draft.projectName || `${draft.profile.productName} · ${modeName(draft.mode)}`).slice(0, 80);
    const project = {
      id: `pr_${Date.now().toString(36)}`,
      name,
      savedAt: new Date().toISOString(),
      mode: draft.mode,
      profile: draft.profile,
      concept: draft.concept,
      prompts: draft.prompts,
      seo: draft.seo,
      analysisMeta: draft.analysisMeta || null,
      projectName: name
    };
    setProjects((list) => [project, ...list].slice(0, 60));
    patch({ projectName: name });
    notify(`Project saved: ${name}`);
  };

  const loadProject = (project) => {
    patch({
      profile: project.profile || null,
      mode: project.mode || 'A',
      concept: project.concept || null,
      prompts: project.prompts || null,
      seo: project.seo || null,
      analysisMeta: project.analysisMeta || null,
      concepts: project.concept ? [project.concept] : [],
      projectName: project.name || ''
    });
    notify(`Loaded project: ${project.name}`);
    scrollTo('analyzer');
  };

  const exportProject = (project) => {
    downloadJson(`${(project.name || 'project').replace(/[^a-z0-9-_]+/gi, '-').toLowerCase()}.json`, {
      exportedAt: new Date().toISOString(),
      app: 'AI Affiliate Content Strategist',
      targetModel: 'Google Flow Omni Flash 1.2',
      ...project
    });
  };

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const profile = draft.profile;
  const policy = useMemo(() => {
    if (!profile) return null;
    const list = catalog?.categories || [];
    const found = list.find((c) => c.key === profile.category?.key);
    if (!found || !found.movement) return null;
    return {
      categoryKey: found.key,
      categoryLabel: found.label,
      allowed: found.movement.allowed || [],
      forbidden: found.movement.forbidden || [],
      handling: found.movement.handling || ''
    };
  }, [profile, catalog]);
  const engineBanner = useMemo(() => {
    if (!engine) return null;
    return engine;
  }, [engine]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo" aria-hidden="true">
            AC
          </div>
          <div>
            <h1>AI Affiliate Content Strategist</h1>
            <p>Private workspace · Philippine affiliate ads · Google Flow Omni Flash 1.2 prompts</p>
          </div>
        </div>
        <div className="engine-pill" title={engine?.detail || ''}>
          <span className={`dot ${engine?.aiEnabled ? 'dot-good' : 'dot-warn'}`} />
          {engine ? engine.label : bootError ? 'Server unreachable' : 'Checking engine…'}
        </div>
      </header>

      <nav className="section-nav" aria-label="Sections">
        {SECTIONS.map((s) => (
          <button type="button" key={s.id} onClick={() => scrollTo(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>

      <main ref={mainRef} className="layout">
        <div className="privacy-note">
          <strong>Private by design.</strong> Images, profiles, prompts and projects are stored only in this browser
          {engine ? ` · generation engine: ${engine.label}` : ''}. Google Flow stays manual — this app never automates uploads or bypasses Flow limits.
        </div>

        {bootError ? (
          <Banner tone="bad" title="Server not reachable">
            {bootError} Reload the page once the server is up. You can still edit the workspace, but analysis and generation need the API.
          </Banner>
        ) : null}

        <UploadSection
          images={draft.images}
          onAddFiles={addFiles}
          onRemoveImage={removeImage}
          onClearImages={clearImages}
          hint={draft.hint}
          setHint={(v) => patch({ hint: v })}
          notes={draft.notes}
          setNotes={(v) => patch({ notes: v })}
          onAnalyze={analyze}
          busy={busy.analyze}
          engine={engine}
          error={errors.analyze}
          onGoAnalyzer={() => scrollTo('analyzer')}
          hasProfile={Boolean(profile)}
        />

        <AnalyzerSection
          profile={profile}
          onChange={updateProfile}
          onSave={saveProduct}
          analysisMeta={draft.analysisMeta}
          catalog={catalog}
          policy={policy}
          busy={busy.analyze || busy.concepts}
          onGenerateConcepts={() => {
            generateConcepts({});
            scrollTo('concepts');
          }}
        />

        <ModeSection mode={draft.mode} setMode={(mode) => patch({ mode, prompts: null })} profile={profile} />

        <ConceptsSection
          profile={profile}
          concepts={draft.concepts}
          concept={draft.concept}
          conceptMeta={draft.conceptMeta}
          onGenerate={() => generateConcepts({})}
          onGenerateMore={() => generateConcepts({ append: true })}
          onSelect={selectConcept}
          onBuildPrompts={() => {
            scrollTo('prompts');
            if (draft.concept) buildPrompts();
          }}
          busy={busy.concepts}
          error={errors.concepts}
          rotation={rotation}
          onClearRotation={clearRotation}
          onGoUpload={() => scrollTo('upload')}
        />

        <PromptsSection
          profile={profile}
          mode={draft.mode}
          concept={draft.concept}
          prompts={draft.prompts}
          onBuild={buildPrompts}
          busy={busy.prompts}
          error={errors.prompts}
          onCopied={(label) => notify(`${label} copied to clipboard.`)}
          onSeo={() => {
            scrollTo('seo');
            runSeo();
          }}
          onSaveProject={saveProject}
        />

        <SeoSection
          profile={profile}
          seo={draft.seo}
          onRun={runSeo}
          busy={busy.seo}
          includeTrends={includeTrends}
          setIncludeTrends={setIncludeTrends}
          error={errors.seo}
          onCopied={(label) => notify(`${label} copied.`)}
          onGoUpload={() => scrollTo('upload')}
        />

        <HistorySection
          products={products}
          onLoad={loadProduct}
          onDelete={(id) => setProducts((list) => list.filter((p) => p.id !== id))}
          onClearAll={() => {
            setProducts([]);
            notify('Product history cleared.');
          }}
        />

        <ProjectsSection
          projects={projects}
          onSaveCurrent={saveProject}
          onLoad={loadProject}
          onDelete={(id) => setProjects((list) => list.filter((p) => p.id !== id))}
          onExport={exportProject}
          onClearAll={() => {
            setProjects([]);
            notify('Saved projects cleared.');
          }}
          canSave={Boolean(profile)}
          projectName={draft.projectName}
          setProjectName={(v) => patch({ projectName: v })}
        />

        <footer className="foot">
          <p>
            Photorealistic · polished · physically plausible · product-focused. Product appearance always comes from your uploaded reference
            image; everything else is strategy around it.
          </p>
          <button
            type="button"
            className="btn small danger"
            onClick={() => {
              if (!window.confirm('Reset the workspace? Saved products and projects stay in history.')) return;
              setDraft({ ...emptyDraft });
              notify('Workspace reset. History and projects kept.');
            }}
          >
            Reset workspace
          </button>
        </footer>
      </main>

      {toast ? <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} /> : null}
    </div>
  );
}
