'use client';

import { hasErrors, lines, validatePackage, type Project, type ProjectCreate } from '@parao/quote';
import { Button, EmptyState, Field, Input, PageHeader, Row, SkeletonForm, SkeletonHeader, Textarea, useToast } from '@parao/ui';
import { Camera, CheckCircle2, MapPinned, Plus, Route } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { track } from '@/lib/analytics';
import ImageUpload from '@/components/ImageUpload';
import { useProjects } from '@/hooks/useFirestoreProjects';
import { useProjectLoader } from '@/hooks/useProjectLoader';
import { useRecents } from '@/hooks/useRecents';
import { page } from '@/styles/page';
import AiWriteButton from '@/components/AiWriteButton';
import RecentChips from '@/components/RecentChips';
import DayRow, { type Day } from './DayRow';
import PackagePreview from './PackagePreview';
import Section from './Section';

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
        <SkeletonHeader description={false} action />
        <SkeletonForm sections={2} label="Loading package" />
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
  const { recents, record } = useRecents();
  const [draft, setDraft] = useState<ProjectCreate>(initial);
  const [days, setDays] = useState<Day[]>(() => toDays(initial.itinerary));
  const [inclusions, setInclusions] = useState(initial.inclusions.join('\n'));
  const [saving, setSaving] = useState<'save' | 'quote' | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [added, setAdded] = useState<number>();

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
      void record({ location: [draft.location], duration: [draft.duration], inclusions: data.inclusions });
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

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Section Icon={MapPinned} title="The trip" hint="What the customer reads first.">
            <Field label="Trip name" error={errors.title}>
              <Input variant="title" value={draft.title} placeholder="Spiti Valley Circuit" onChange={(e) => set('title', e.target.value)} />
            </Field>
            <Row gap={3}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Field label="Location">
                  <Input value={draft.location ?? ''} placeholder="Kaza, Himachal" onChange={(e) => set('location', e.target.value)} />
                </Field>
                <RecentChips label="location" values={recents.location} current={draft.location ?? ''} mode="value" onPick={(v) => set('location', v)} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Field label="Duration" hint="The leading number sets the day count">
                  <Input value={draft.duration ?? ''} placeholder="5 Days / 4 Nights" onChange={(e) => set('duration', e.target.value)} />
                </Field>
                <RecentChips label="duration" values={recents.duration} current={draft.duration ?? ''} mode="value" onPick={(v) => set('duration', v)} />
              </div>
              <Field label="Price per person (₹)" error={errors.price}>
                <Input
                  type="number"
                  min={0}
                  value={draft.price ?? ''}
                  placeholder="24000"
                  onChange={(e) => set('price', Number(e.target.value) || undefined)}
                />
              </Field>
            </Row>
          </Section>

          <Section Icon={Camera} title="Cover photo" hint="The first thing on the quote. A wide landscape works best.">
            <ImageUpload value={draft.image} onChange={(v) => set('image', v)} label="Add cover photo" aspect={3} />
          </Section>

          <Section Icon={Route} title="Day by day" hint="A few words a day is enough. The trail on the right fills in as you type.">
            {errors.itinerary && (
              <p role="alert" className="text-sm text-danger-fg">
                {errors.itinerary}
              </p>
            )}
            <ol className="flex flex-col">
              {days.map((d, i) => (
                <DayRow
                  key={d.key}
                  day={d}
                  position={i + 1}
                  last={i === days.length - 1}
                  focus={d.key === added}
                  onChange={(patch) => edit(() => setDays((all) => all.map((x) => (x.key === d.key ? { ...x, ...patch } : x))))}
                  onRemove={() => edit(() => setDays((all) => all.filter((x) => x.key !== d.key)))}
                  context={{ trip: draft.title, location: draft.location }}
                />
              ))}
            </ol>
            <button
              type="button"
              onClick={() =>
                edit(() => {
                  const key = nextKey(days);
                  setAdded(key);
                  setDays((all) => [...all, { key, title: '', description: '' }]);
                })
              }
              className="flex items-center gap-4 self-start rounded-md text-sm font-medium text-fg-muted transition-colors duration-fast ease-standard hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full border-2 border-dashed border-line-strong">
                <Plus size={16} />
              </span>
              Add day
            </button>
          </Section>

          <Section Icon={CheckCircle2} title="Included" hint="Hotels, meals, transfers. One per line, so the quote can list them.">
            <Field
              label="Included, one per line"
              action={
                <AiWriteButton
                  field="inclusions"
                  label="Included"
                  value={inclusions}
                  onChange={(v) => {
                    setInclusions(v);
                    setDirty(true);
                  }}
                  context={{ trip: draft.title, location: draft.location }}
                />
              }
            >
              <Textarea
                rows={6}
                value={inclusions}
                placeholder={'Hotel stay with breakfast\nAll transfers by private cab'}
                onChange={(e) => {
                  setInclusions(e.target.value);
                  setDirty(true);
                }}
              />
            </Field>
            <RecentChips
              label="inclusions"
              values={recents.inclusions}
              current={inclusions}
              mode="line"
              onPick={(v) => {
                setInclusions(v);
                setDirty(true);
              }}
            />
          </Section>
        </div>

        <PackagePreview draft={draft} days={days} included={lines(inclusions).length} />
      </div>
    </div>
  );
}
