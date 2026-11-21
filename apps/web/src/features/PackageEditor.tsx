'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Card, Field, Input, PageHeader, Row, Stack, Textarea } from '@parao/ui';
import { lines } from '@parao/quote';
import type { Project, ProjectCreate } from '@parao/quote';
import ImageUpload from '@/components/ImageUpload';
import { useProjects } from '@/hooks/useFirestoreProjects';
import { useProjectLoader } from '@/hooks/useProjectLoader';
import page from './page.module.scss';

const EMPTY: ProjectCreate = {
  title: '',
  location: '',
  duration: '',
  price: undefined,
  image: '',
  itinerary: [{ title: '', description: '' }],
  inclusions: [],
};

export default function PackageEditor({ id }: { id?: string }) {
  const { project, isLoading } = useProjectLoader(id);
  if (id && isLoading) return <main className={page.main}>Loading</main>;
  if (id && !project) return <main className={page.main}>Package not found.</main>;
  const { id: _i, createdAt: _c, updatedAt: _u, ...initial } = project ?? ({} as Project);
  // The form mounts only once the package has loaded, so its state starts from the saved values.
  return <EditorForm id={id} initial={project ? initial : EMPTY} />;
}

function EditorForm({ id, initial }: { id?: string; initial: ProjectCreate }) {
  const router = useRouter();
  const { addProject, updateProject } = useProjects();
  const [draft, setDraft] = useState<ProjectCreate>(initial);
  const [inclusions, setInclusions] = useState(initial.inclusions.join('\n'));
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProjectCreate>(k: K, v: ProjectCreate[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const setDay = (i: number, patch: Partial<ProjectCreate['itinerary'][number]>) =>
    set(
      'itinerary',
      draft.itinerary.map((d, j) => (j === i ? { ...d, ...patch } : d)),
    );

  const save = async (thenQuote: boolean) => {
    setSaving(true);
    try {
      const data = { ...draft, inclusions: lines(inclusions), itinerary: draft.itinerary.filter((d) => d.title.trim()) };
      const savedId = id ?? (await addProject(data)).id;
      if (id) await updateProject(id, data);
      router.push(thenQuote ? `/packages/${savedId}/quote` : '/packages');
    } finally {
      setSaving(false);
    }
  };

  const blocked = !draft.title.trim() || saving;

  return (
    <main className={page.main}>
      <PageHeader title={id ? 'Edit package' : 'New package'}>
        <Button disabled={blocked} onClick={() => save(false)}>
          Save
        </Button>
        <Button variant="primary" disabled={blocked} onClick={() => save(true)}>
          Save and make a quote
        </Button>
      </PageHeader>

      <Stack gap={4}>
        <Card>
          <Stack gap={4}>
            <Field label="Trip name">
              <Input value={draft.title} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Row gap={3}>
              <Field label="Location">
                <Input value={draft.location ?? ''} onChange={(e) => set('location', e.target.value)} />
              </Field>
              <Field label="Duration">
                <Input value={draft.duration ?? ''} placeholder="5 Days / 4 Nights" onChange={(e) => set('duration', e.target.value)} />
              </Field>
              <Field label="Price per person (₹)">
                <Input type="number" min={0} value={draft.price ?? ''} onChange={(e) => set('price', Number(e.target.value) || undefined)} />
              </Field>
            </Row>
            <Field label="Cover photo">
              <ImageUpload value={draft.image} onChange={(v) => set('image', v)} label="Add cover photo" aspect={3} />
            </Field>
          </Stack>
        </Card>

        <Card>
          <Stack gap={4}>
            <strong>Day by day</strong>
            {draft.itinerary.map((d, i) => (
              // Day rows have no id and are only ever edited in place, so their position is their identity
              // eslint-disable-next-line react/no-array-index-key
              <Row key={i} gap={3} style={{ alignItems: 'flex-start' }}>
                <div style={{ flex: '0 0 40%' }}>
                  <Field label={`Day ${i + 1}`}>
                    <Input value={d.title} onChange={(e) => setDay(i, { title: e.target.value })} />
                  </Field>
                </div>
                <Field label="Details">
                  <Textarea rows={2} value={d.description ?? ''} onChange={(e) => setDay(i, { description: e.target.value })} />
                </Field>
                <Button
                  variant="ghost"
                  style={{ marginTop: 20 }}
                  onClick={() =>
                    set(
                      'itinerary',
                      draft.itinerary.filter((_, j) => j !== i),
                    )
                  }
                >
                  Remove
                </Button>
              </Row>
            ))}
            <div>
              <Button onClick={() => set('itinerary', [...draft.itinerary, { title: '', description: '' }])}>Add day</Button>
            </div>
          </Stack>
        </Card>

        <Card>
          <Field label="Included, one per line">
            <Textarea rows={6} value={inclusions} onChange={(e) => setInclusions(e.target.value)} />
          </Field>
        </Card>
      </Stack>
    </main>
  );
}
