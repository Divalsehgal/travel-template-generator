'use client';

import { useState } from 'react';
import { Button, Card, Field, Input, PageHeader, Row, Stack, Textarea } from '@parao/ui';
import type { Agency } from '@parao/quote';
import ImageUpload from '@/components/ImageUpload';
import { useAgency } from '@/hooks/useAgency';
import page from './page.module.scss';

export default function AgencySettings() {
  const { agency, loading, save } = useAgency();
  if (loading) return <main className={page.main}>Loading</main>;
  return <Form agency={agency} save={save} />;
}

function Form({ agency, save }: { agency: Agency; save: (a: Agency) => Promise<void> }) {
  const [a, setA] = useState<Agency>(agency);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Agency>(k: K, v: Agency[K]) => setA((x) => ({ ...x, [k]: v }));
  const text = (k: 'name' | 'phone' | 'email' | 'website' | 'gstin', label: string) => (
    <Field label={label}>
      <Input value={a[k] ?? ''} onChange={(e) => set(k, e.target.value)} />
    </Field>
  );
  const num = (k: 'gstPct' | 'advancePct' | 'validDays', label: string) => (
    <Field label={label}>
      <Input type="number" min={0} value={a[k]} onChange={(e) => set(k, Number(e.target.value) || 0)} />
    </Field>
  );

  return (
    <main className={page.main}>
      <PageHeader title="Agency">
        <Button
          variant="primary"
          disabled={!a.name.trim()}
          onClick={async () => {
            await save(a);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        >
          {saved ? 'Saved' : 'Save'}
        </Button>
      </PageHeader>
      <p className={page.muted}>Set once. Every quote uses these, and you can still change them on a single quote.</p>

      <Stack gap={4}>
        <Card>
          <Stack gap={4}>
            <strong>On every quote</strong>
            {text('name', 'Agency name')}
            <Row>
              {text('phone', 'Phone')}
              {text('email', 'Email')}
            </Row>
            <Row>
              {text('website', 'Website')}
              {text('gstin', 'GSTIN (optional)')}
            </Row>
            <Row>
              <Field label="Brand colour">
                <Input type="color" value={a.color} onChange={(e) => set('color', e.target.value)} />
              </Field>
              <Field label="Logo">
                <ImageUpload value={a.logo} onChange={(v) => set('logo', v)} label="Add logo" aspect={1} format="image/png" maxWidth={240} padding={6} />
              </Field>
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
    </main>
  );
}
