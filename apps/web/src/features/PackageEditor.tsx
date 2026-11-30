'use client';

import { hasErrors, lines, validatePackage, type Project, type ProjectCreate } from '@parao/quote';
import { Button, Card, EmptyState, Field, FieldGroup, Input, PageHeader, Row, SkeletonList, Stack, Textarea, useToast } from '@parao/ui';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { track } from '@/lib/analytics';
import ImageUpload from '../components/ImageUpload';
import { useProjects } from '../hooks/useFirestoreProjects';
import { useProjectLoader } from '../hooks/useProjectLoader';
import DayRow, { type Day } from './DayRow';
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
  const { project, isLoading, error } = useProjectLoader(id);
  if (id && isLoading) {
    return (
      <div className={page.main}>
        <SkeletonList rows={3} label="Loading package" />
      </div>
    );
  }
  if (id && (error || !project)) {
    return (
      <div className={page.main}>
        <EmptyState
          title={error ? 'Could not load this package' : 'Package not found'}
          actions={
            <Button variant="primary" href="/packages">
              Back to packages
            </Button>
          }
        >
          {error ? 'Check your connection and try again.' : 'It may have been deleted.'}
        </EmptyState>
      </div>
    );
  }
  const { id: _i, createdAt: _c, updatedAt: _u, ...initial } = project ?? ({} as Project);
  // The form mounts only once the package has loaded, so its state starts from the saved values.
  return <EditorForm id={id} initial={project ? initial : EMPTY} />;
}

const toDays = (days: ProjectCreate['itinerary']): Day[] => days.map((d, i) => ({ key: i, title: d.title, description: d.description ?? '' }));

/** One more than the highest key in use, so a new row never reuses the key of one that was removed */
const nextKey = (days: Day[]) => days.reduce((highest, d) => Math.max(highest, d.key), -1) + 1;

function EditorForm({ id, initial }: { id?: string; initial: ProjectCreate }) {
  const router = useRouter();
  const toast = useToast();
  const { addProject, updateProject } = useProjects();
  const [draft, setDraft] = useState<ProjectCreate>(initial);
  const [days, setDays] = useState<Day[]>(() => toDays(initial.itinerary));
  const [inclusions, setInclusions] = useState(initial.inclusions.join('\n'));
  const [saving, setSaving] = useState<'save' | 'quote' | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [dirty, setDirty] = useState(false);

  const itinerary = days.map(({ title, description }) => ({ title, description }));
  const errors = attempted ? validatePackage({ ...draft, itinerary }) : {};

  // Closing the tab with edits that were never saved is the easy way to lose a morning's work
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    globalThis.addEventListener('beforeunload', warn);
    return () => globalThis.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const edit = (apply: () => void) => {
    apply();
    setDirty(true);
  };
  const set = <K extends keyof ProjectCreate>(k: K, v: ProjectCreate[K]) => edit(() => setDraft((d) => ({ ...d, [k]: v })));

  const save = async (thenQuote: boolean) => {
    setAttempted(true);
    const data = { ...draft, inclusions: lines(inclusions), itinerary: itinerary.filter((d) => d.title.trim()) };
    if (hasErrors(validatePackage({ ...draft, itinerary }))) return toast('Fix the highlighted fields and save again', 'error');
    setSaving(thenQuote ? 'quote' : 'save');
    try {
      const savedId = id ?? (await addProject(data)).id;
      if (id) await updateProject(id, data);
      setDirty(false);
      if (!id) track('package_created');
      toast('Package saved', 'success');
      router.push(thenQuote ? `/packages/${savedId}/quote` : '/packages');
    } catch {
      toast('Could not save. Check your connection and try again.', 'error');
      setSaving(null);
    }
  };

  return (
    <div className={page.main}>
      <PageHeader title={id ? 'Edit package' : 'New package'} description="A trip you quote often. You can change the price on each quote.">
        <Button loading={saving === 'save'} disabled={saving !== null} onClick={() => save(false)}>
          Save
        </Button>
        <Button variant="primary" loading={saving === 'quote'} disabled={saving !== null} onClick={() => save(true)}>
          Save and make a quote
        </Button>
      </PageHeader>

      <Stack gap={4}>
        <Card>
          <Stack gap={4}>
            <Field label="Trip name" error={errors.title}>
              <Input value={draft.title} onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Row gap={3}>
              <Field label="Location">
                <Input value={draft.location ?? ''} onChange={(e) => set('location', e.target.value)} />
              </Field>
              <Field label="Duration" hint="The leading number sets the day count">
                <Input value={draft.duration ?? ''} placeholder="5 Days / 4 Nights" onChange={(e) => set('duration', e.target.value)} />
              </Field>
              <Field label="Price per person (₹)" error={errors.price}>
                <Input type="number" min={0} value={draft.price ?? ''} onChange={(e) => set('price', Number(e.target.value) || undefined)} />
              </Field>
            </Row>
            <FieldGroup label="Cover photo">
              <ImageUpload value={draft.image} onChange={(v) => set('image', v)} label="Add cover photo" aspect={3} />
            </FieldGroup>
          </Stack>
        </Card>

        <Card>
          <Stack gap={4}>
            <strong>Day by day</strong>
            {errors.itinerary && <p role="alert">{errors.itinerary}</p>}
            {days.map((d, i) => (
              <DayRow
                key={d.key}
                day={d}
                position={i + 1}
                onChange={(patch) => edit(() => setDays((all) => all.map((x) => (x.key === d.key ? { ...x, ...patch } : x))))}
                onRemove={() => edit(() => setDays((all) => all.filter((x) => x.key !== d.key)))}
              />
            ))}
            <div>
              <Button onClick={() => edit(() => setDays((all) => [...all, { key: nextKey(all), title: '', description: '' }]))}>Add day</Button>
            </div>
          </Stack>
        </Card>

        <Card>
          <Field label="Included, one per line">
            <Textarea
              rows={6}
              value={inclusions}
              onChange={(e) => {
                setInclusions(e.target.value);
                setDirty(true);
              }}
            />
          </Field>
        </Card>
      </Stack>
    </div>
  );
}
