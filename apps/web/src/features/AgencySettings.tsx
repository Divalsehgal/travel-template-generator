'use client';

import { hasErrors, validateAgency, type Agency } from '@parao/quote';
import { Button, Card, EmptyState, Field, FieldGroup, Input, PageHeader, Row, SkeletonList, Stack, Textarea, useToast } from '@parao/ui';
import { useState } from 'react';
import ImageUpload from '../components/ImageUpload';
import { useAgency } from '../hooks/useAgency';
import page from './page.module.scss';

export default function AgencySettings() {
  const { agency, loading, error, save } = useAgency();
  if (loading) {
    return (
      <div className={page.main}>
        <SkeletonList rows={3} label="Loading agency settings" />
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
  const [saving, setSaving] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const errors = validateAgency(a);
  const shown = attempted ? errors : {};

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
      toast('Agency settings saved', 'success');
    } catch {
      toast('Could not save. Check your connection and try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={page.main}>
      <PageHeader title="Agency" description="Set once. Every quote uses these, and you can still change them on a single quote.">
        <Button variant="primary" loading={saving} onClick={submit}>
          Save
        </Button>
      </PageHeader>

      <Stack gap={4}>
        <Card>
          <Stack gap={4}>
            <strong>On every quote</strong>
            {text('name', 'Agency name', { autoComplete: 'organization' })}
            <Row>
              {text('phone', 'Phone', { inputMode: 'tel', autoComplete: 'tel' })}
              {text('email', 'Email', { inputMode: 'email', autoComplete: 'email' })}
            </Row>
            <Row>
              {text('website', 'Website')}
              {text('gstin', 'GSTIN (optional)')}
            </Row>
            <Row>
              <Field label="Brand colour">
                <Input type="color" value={a.color} onChange={(e) => set('color', e.target.value)} />
              </Field>
              <FieldGroup label="Logo">
                <ImageUpload value={a.logo} onChange={(v) => set('logo', v)} label="Add logo" aspect={1} format="image/png" maxWidth={240} padding={6} />
              </FieldGroup>
            </Row>
          </Stack>
        </Card>

        <Card>
          <Stack gap={4}>
            <strong>Defaults for new quotes</strong>
            <Row>
              {num('gstPct', 'GST %')}
              {num('advancePct', 'Advance %')}
              {num('validDays', 'Valid for (days)')}
            </Row>
            <Field label="Not included, one per line">
              <Textarea rows={4} value={a.exclusions} onChange={(e) => set('exclusions', e.target.value)} />
            </Field>
            <Field label="Terms, one per line">
              <Textarea rows={4} value={a.terms} onChange={(e) => set('terms', e.target.value)} />
            </Field>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}
