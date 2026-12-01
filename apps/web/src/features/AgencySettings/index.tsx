'use client';

import { hasErrors, lines, validateAgency, type Agency } from '@parao/quote';
import { Button, EmptyState, Field, FieldGroup, Input, PageHeader, Row, Select, SkeletonForm, SkeletonHeader, Stack, Textarea, useToast } from '@parao/ui';
import { Building2, Palette, Receipt, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import AiWriteButton from '@/components/AiWriteButton';
import ImageUpload from '@/components/ImageUpload';
import RecentChips from '@/components/RecentChips';
import { DEFAULT_TEMPLATE, TEMPLATES } from '@/components/QuoteDocument/templates';
import { useAgency } from '@/hooks/useAgency';
import { useRecents } from '@/hooks/useRecents';
import { page } from '@/styles/page';
import BrandColor from './BrandColor';
import BrandPreview from './BrandPreview';

export default function AgencySettings() {
  const { agency, loading, error, save } = useAgency();
  if (loading) {
    return (
      <div className={page.main}>
        <SkeletonHeader description action />
        <SkeletonForm label="Loading agency settings" />
      </div>
    );
  }
  if (error) {
    return (
      <div className={page.main}>
        <EmptyState
          title="Could not load your agency settings"
          actions={
            <Button variant="primary" onClick={() => globalThis.location.reload()}>
              Reload
            </Button>
          }
        >
          Check your connection. Nothing has been lost.
        </EmptyState>
      </div>
    );
  }
  return <Form agency={agency} save={save} />;
}

function Form({ agency, save }: { agency: Agency; save: (a: Agency) => Promise<void> }) {
  const toast = useToast();
  const [a, setA] = useState<Agency>(agency);
  const { recents, record } = useRecents();
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const errors = validateAgency(a);
  const shown = attempted ? errors : {};
  const dirty = JSON.stringify(a) !== JSON.stringify(agency);

  const set = <K extends keyof Agency>(k: K, v: Agency[K]) => setA((x) => ({ ...x, [k]: v }));
  const text = (k: 'name' | 'phone' | 'email' | 'website' | 'gstin', label: string, props: { autoComplete?: string; inputMode?: 'tel' | 'email' } = {}) => (
    <Field label={label} error={shown[k]}>
      <Input value={a[k] ?? ''} onChange={(e) => set(k, e.target.value)} {...props} />
    </Field>
  );
  const num = (k: 'gstPct' | 'advancePct' | 'validDays', label: string) => (
    <Field label={label} error={shown[k]}>
      <Input type="number" min={0} value={a[k]} onChange={(e) => set(k, Number(e.target.value) || 0)} />
    </Field>
  );

  const submit = async () => {
    setAttempted(true);
    if (hasErrors(errors)) return toast('Fix the highlighted fields and save again', 'error');
    setSaving(true);
    try {
      await save(a);
      void record({ exclusions: lines(a.exclusions), terms: lines(a.terms) });
      toast('Agency settings saved', 'success');
    } catch {
      toast('Could not save. Check your connection and try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={page.main}>
      <PageHeader title="Agency profile" description="Set once. Every quote uses these.">
        {dirty && <span className="self-center text-sm text-fg-subtle">Unsaved changes</span>}
        <Button variant="primary" loading={saving} onClick={submit}>
          Save
        </Button>
      </PageHeader>

      <BrandPreview agency={a} />

      <Section Icon={Building2} title="Contact details" description="Printed on every quote, so customers know who to call.">
        {text('name', 'Agency name', { autoComplete: 'organization' })}
        <Row>
          {text('phone', 'Phone', { inputMode: 'tel', autoComplete: 'tel' })}
          {text('email', 'Email', { inputMode: 'email', autoComplete: 'email' })}
        </Row>
        <Row>
          {text('website', 'Website')}
          {text('gstin', 'GSTIN (optional)')}
        </Row>
      </Section>

      <Section Icon={Palette} title="Brand" description="Your logo and colour on the quote your customer opens.">
        <Row>
          <FieldGroup label="Logo">
            <ImageUpload value={a.logo} onChange={(v) => set('logo', v)} label="Add logo" aspect={1} format="image/png" maxWidth={240} padding={6} />
          </FieldGroup>
          <Stack gap={4}>
            <Field label="Quote style">
              <Select value={a.template ?? DEFAULT_TEMPLATE} onChange={(e) => set('template', e.target.value)}>
                {Object.entries(TEMPLATES).map(([id, t]) => (
                  <option key={id} value={id}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <BrandColor value={a.color} logo={a.logo} onChange={(c) => set('color', c)} />
          </Stack>
        </Row>
      </Section>

      <Section Icon={Receipt} title="Quote defaults" description="Filled in on every new quote. You can still change them on one quote.">
        <Row>
          {num('gstPct', 'GST %')}
          {num('advancePct', 'Advance %')}
          {num('validDays', 'Valid for (days)')}
        </Row>
        <Field
          label="Not included, one per line"
          action={<AiWriteButton field="exclusions" label="Not included" value={a.exclusions} onChange={(v) => set('exclusions', v)} />}
        >
          <Textarea rows={4} value={a.exclusions} onChange={(e) => set('exclusions', e.target.value)} />
        </Field>
        <RecentChips label="exclusions" values={recents.exclusions} current={a.exclusions} mode="line" onPick={(v) => set('exclusions', v)} />
        <Field label="Terms, one per line" action={<AiWriteButton field="terms" label="Terms" value={a.terms} onChange={(v) => set('terms', v)} />}>
          <Textarea rows={4} value={a.terms} onChange={(e) => set('terms', e.target.value)} />
        </Field>
        <RecentChips label="terms" values={recents.terms} current={a.terms} mode="line" onPick={(v) => set('terms', v)} />
      </Section>
    </div>
  );
}

/** A settings group: what it is on the left, its fields on the right. Stacks on a phone. */
function Section({ Icon, title, description, children }: { Icon: LucideIcon; title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 first-of-type:border-t-0 first-of-type:pt-2 lg:grid-cols-3 lg:gap-8">
      <div>
        <h2 className="flex items-center gap-2 font-text text-md font-semibold">
          <Icon size={16} aria-hidden="true" className="flex-none text-accent-fg" />
          {title}
        </h2>
        <p className="mt-1 text-sm text-fg-subtle">{description}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">{children}</div>
    </section>
  );
}
