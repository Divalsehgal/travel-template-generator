import type { Recents } from '@parao/quote';
import { Button, Card, Field, Input, Row, Stack, Textarea } from '@parao/ui';
import type { ChangeEvent } from 'react';
import AiWriteButton from '@/components/AiWriteButton';
import RecentChips from '@/components/RecentChips';
import type { Draft } from '@/hooks/useQuoteDraft';
import { page } from '@/styles/page';

interface Props {
  /** Lines this agent used before, offered under the wording fields */
  recents: Recents;
  draft: Draft;
  set: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
  packagePrice?: number;
  onSavePrice: () => void;
  /** Shown only after a failed attempt, so the form is not red before anyone has typed */
  nameError?: string;
  priceError?: string;
}

const num =
  (apply: (v: number) => void, min = 0) =>
  (e: ChangeEvent<HTMLInputElement>) =>
    apply(Math.max(Number(e.target.value) || 0, min));

export default function QuoteForm({ draft: d, set, recents, packagePrice, onSavePrice, nameError, priceError }: Props) {
  return (
    <Card className="lg:sticky lg:top-4">
      <form onSubmit={(e) => e.preventDefault()}>
        <Stack gap={4}>
          <strong>Enquiry</strong>
          <Field label="Name" error={nameError}>
            <Input value={d.name} autoComplete="name" onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="WhatsApp number" hint="Ten digits; +91 is added for you">
            <Input value={d.phone} inputMode="tel" autoComplete="tel" onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Row>
            <Field label="Travellers">
              <Input type="number" min={1} value={d.pax} onChange={num((v) => set('pax', v), 1)} />
            </Field>
            <Field label="Start date">
              <Input type="date" value={d.startDate} onChange={(e) => set('startDate', e.target.value)} />
            </Field>
          </Row>

          <strong>Price</strong>
          <Row>
            <Field label="Per person (₹)" error={priceError}>
              <Input type="number" value={d.rate || ''} onChange={num((v) => set('rate', v))} />
            </Field>
            <Field label="Discount (₹)">
              <Input type="number" value={d.discount || ''} onChange={num((v) => set('discount', v))} />
            </Field>
          </Row>
          {d.rate > 0 && d.rate !== packagePrice && (
            <Button variant="ghost" onClick={onSavePrice}>
              Save ₹{d.rate} as the package price
            </Button>
          )}
          <Row>
            <Field label="GST %">
              <Input type="number" value={d.gstPct} onChange={num((v) => set('gstPct', v))} />
            </Field>
            <Field label="Advance %">
              <Input type="number" value={d.advancePct} onChange={num((v) => set('advancePct', v))} />
            </Field>
            <Field label="Valid (days)">
              <Input type="number" value={d.validDays} onChange={num((v) => set('validDays', v), 1)} />
            </Field>
          </Row>

          <details>
            <summary className={page.summary}>Edit wording for this quote</summary>
            <Stack gap={4} className="mt-3">
              <Field
                label="Not included"
                action={<AiWriteButton field="exclusions" label="Not included" value={d.exclusions} onChange={(v) => set('exclusions', v)} />}
              >
                <Textarea rows={4} value={d.exclusions} onChange={(e) => set('exclusions', e.target.value)} />
              </Field>
              <RecentChips label="exclusions" values={recents.exclusions} current={d.exclusions} mode="line" onPick={(v) => set('exclusions', v)} />
              <Field label="Terms" action={<AiWriteButton field="terms" label="Terms" value={d.terms} onChange={(v) => set('terms', v)} />}>
                <Textarea rows={4} value={d.terms} onChange={(e) => set('terms', e.target.value)} />
              </Field>
              <RecentChips label="terms" values={recents.terms} current={d.terms} mode="line" onPick={(v) => set('terms', v)} />
            </Stack>
          </details>
        </Stack>
      </form>
    </Card>
  );
}
