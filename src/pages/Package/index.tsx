import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Shell from '../../components/Shell';
import ImageUpload from '../../components/ImageUpload';
import { useProjects } from '../../hooks/useFirestoreProjects';
import { useProjectLoader } from '../../hooks/useProjectLoader';
import { lines } from '../../types/quote';
import type { ProjectCreate } from '../../types/project';
import ui from '../../styles/ui.module.scss';

const EMPTY: ProjectCreate = { title: '', location: '', duration: '', price: undefined, image: '', itinerary: [{ title: '', description: '' }], inclusions: [] };

export default function Package() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addProject, updateProject } = useProjects();
  const { project, isLoading } = useProjectLoader(id);
  const [draft, setDraft] = useState<ProjectCreate>(EMPTY);
  const [inclusions, setInclusions] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!project) return;
    const { id: _i, createdAt: _c, updatedAt: _u, ...rest } = project;
    setDraft(rest);
    setInclusions(rest.inclusions.join('\n'));
  }, [project]);

  const set = <K extends keyof ProjectCreate>(k: K, v: ProjectCreate[K]) => setDraft(d => ({ ...d, [k]: v }));
  const setDay = (i: number, patch: Partial<ProjectCreate['itinerary'][number]>) =>
    set('itinerary', draft.itinerary.map((d, j) => (j === i ? { ...d, ...patch } : d)));

  const save = async (thenQuote: boolean) => {
    setSaving(true);
    try {
      const data = {
        ...draft,
        inclusions: lines(inclusions),
        itinerary: draft.itinerary.filter(d => d.title.trim()),
      };
      const savedId = id ?? (await addProject(data)).id;
      if (id) await updateProject(id, data);
      navigate(thenQuote ? `/projects/${savedId}/quote` : '/projects');
    } finally {
      setSaving(false);
    }
  };

  if (id && isLoading) return <Shell><main className={ui.main}>Loading</main></Shell>;

  return (
    <Shell>
      <main className={ui.main}>
        <div className={ui.head}>
          <h1>{id ? 'Edit package' : 'New package'}</h1>
          <div className={ui.row} style={{ gap: 8 }}>
            <button className={ui.btn} disabled={!draft.title.trim() || saving} onClick={() => save(false)}>Save</button>
            <button className={ui.btnPrimary} disabled={!draft.title.trim() || saving} onClick={() => save(true)}>Save and make a quote</button>
          </div>
        </div>

        <div className={ui.stack}>
          <section className={`${ui.card} ${ui.stack}`}>
            <label className={ui.field}>Trip name
              <input value={draft.title} onChange={e => set('title', e.target.value)} />
            </label>
            <div className={ui.row}>
              <label className={ui.field}>Location
                <input value={draft.location ?? ''} onChange={e => set('location', e.target.value)} />
              </label>
              <label className={ui.field}>Duration
                <input value={draft.duration ?? ''} placeholder="5 Days / 4 Nights" onChange={e => set('duration', e.target.value)} />
              </label>
              <label className={ui.field}>Price per person (₹)
                <input type="number" min={0} value={draft.price ?? ''} onChange={e => set('price', Number(e.target.value) || undefined)} />
              </label>
            </div>
            <div className={ui.field}>Cover photo
              <ImageUpload value={draft.image} onChange={(v: string) => set('image', v)} label="Add cover photo" aspect={3} format="image/jpeg" />
            </div>
          </section>

          <section className={`${ui.card} ${ui.stack}`}>
            <strong>Day by day</strong>
            {draft.itinerary.map((d, i) => (
              <div key={i} className={ui.row} style={{ alignItems: 'flex-start' }}>
                <label className={ui.field} style={{ flex: '0 0 40%' }}>Day {i + 1}
                  <input value={d.title} onChange={e => setDay(i, { title: e.target.value })} />
                </label>
                <label className={ui.field}>Details
                  <textarea rows={2} value={d.description ?? ''} onChange={e => setDay(i, { description: e.target.value })} />
                </label>
                <button className={ui.btnText} style={{ flex: 'none', marginTop: 20 }} onClick={() => set('itinerary', draft.itinerary.filter((_, j) => j !== i))}>Remove</button>
              </div>
            ))}
            <div><button className={ui.btn} onClick={() => set('itinerary', [...draft.itinerary, { title: '', description: '' }])}>Add day</button></div>
          </section>

          <section className={`${ui.card} ${ui.stack}`}>
            <label className={ui.field}>Included, one per line
              <textarea rows={6} value={inclusions} onChange={e => setInclusions(e.target.value)} />
            </label>
          </section>
        </div>
      </main>
    </Shell>
  );
}
