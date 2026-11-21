'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Button, Card, Field, Input, Notice, PageHeader, Row, Stack, Textarea } from '@parao/ui';
import { computeTotals, whatsappLink } from '@parao/quote';
import type { Project, Agency, QuoteData, QuoteStatus } from '@parao/quote';
import QuoteDocument from '@/components/QuoteDocument';
import { useProjects } from '@/hooks/useFirestoreProjects';
import { useProjectLoader } from '@/hooks/useProjectLoader';
import { useAgency } from '@/hooks/useAgency';
import { useQuotes } from '@/hooks/useQuotes';
import { useQuotePrint } from '@/hooks/useQuotePrint';
import { shareUrl } from '@/lib/share';
import page from './page.module.scss';
import styles from './QuoteBuilder.module.scss';

function Builder({ project, agency, hasAgency }: { project: Project; agency: Agency; hasAgency: boolean }) {
  const { updateProject } = useProjects();
  const { add, update } = useQuotes();
  const printRef = useRef<HTMLDivElement>(null);
  const [today] = useState(() => new Date());
  const [number] = useState(() => `Q-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${String(Date.now()).slice(-3)}`);
  const [qid, setQid] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [pax, setPax] = useState(2);
  const [startDate, setStartDate] = useState('');
  const [rate, setRate] = useState(project.price ?? 0);
  const [discount, setDiscount] = useState(0);
  const [gstPct, setGstPct] = useState(agency.gstPct);
  const [advancePct, setAdvancePct] = useState(agency.advancePct);
  const [validDays, setValidDays] = useState(agency.validDays);
  const [exclusions, setExclusions] = useState(agency.exclusions);
  const [terms, setTerms] = useState(agency.terms);

  const data: QuoteData = {
    number,
    createdAt: today.toISOString(),
    validTill: new Date(today.getTime() + validDays * 86400000).toISOString(),
    customer: { name, phone },
    pax,
    startDate: startDate || undefined,
    rate,
    discount,
    gstPct,
    advancePct,
    exclusions,
    terms,
    agency,
    trip: {
      title: project.title,
      location: project.location,
      duration: project.duration,
      image: project.image,
      itinerary: project.itinerary,
      inclusions: project.inclusions,
    },
  };
  const ready = name.trim() !== '' && rate > 0;
  const print = useQuotePrint(printRef, data);

  // First action creates the record; later ones update it, so one quote is never saved twice.
  const persist = async (status: QuoteStatus) => {
    const patch = { ...data, projectId: project.id, total: computeTotals(data).total };
    if (qid) {
      await update(qid, status === 'sent' ? { ...patch, status } : patch);
      return qid;
    }
    const id = await add({ ...patch, status });
    setQid(id);
    return id;
  };

  const sendWhatsApp = async () => {
    const w = window.open('', '_blank'); // opened first so the browser doesn't treat it as a popup
    const id = await persist('sent');
    if (w) w.location.href = whatsappLink(data, shareUrl(id));
  };
  const download = async () => {
    await persist('draft');
    print();
  };

  const n =
    (set: (v: number) => void, min = 0) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      set(Math.max(Number(e.target.value) || 0, min));

  return (
    <div className={page.wide}>
      <PageHeader title={`Quote for ${project.title}`}>
        <Button disabled={!ready} onClick={download}>
          Download PDF
        </Button>
        <Button variant="primary" disabled={!ready || !phone.replaceAll(/\D/g, '')} onClick={sendWhatsApp}>
          Send on WhatsApp
        </Button>
      </PageHeader>
      {!hasAgency && (
        <Notice>
          Your agency name and contact are blank on this quote. <Link href="/settings">Set up agency</Link>
        </Notice>
      )}

      <div className={styles.layout}>
        <Card className={styles.form}>
          <form onSubmit={(e) => e.preventDefault()}>
            <Stack gap={4}>
              <strong>Enquiry</strong>
              <Field label="Name">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="WhatsApp number">
                <Input value={phone} inputMode="tel" onChange={(e) => setPhone(e.target.value)} />
              </Field>
              <Row>
                <Field label="Travellers">
                  <Input type="number" min={1} value={pax} onChange={n(setPax, 1)} />
                </Field>
                <Field label="Start date">
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </Field>
              </Row>

              <strong>Price</strong>
              <Row>
                <Field label="Per person (₹)">
                  <Input type="number" value={rate || ''} onChange={n(setRate)} />
                </Field>
                <Field label="Discount (₹)">
                  <Input type="number" value={discount || ''} onChange={n(setDiscount)} />
                </Field>
              </Row>
              {rate > 0 && rate !== project.price && (
                <Button variant="ghost" onClick={() => updateProject(project.id, { price: rate })}>
                  Save ₹{rate} as the package price
                </Button>
              )}
              <Row>
                <Field label="GST %">
                  <Input type="number" value={gstPct} onChange={n(setGstPct)} />
                </Field>
                <Field label="Advance %">
                  <Input type="number" value={advancePct} onChange={n(setAdvancePct)} />
                </Field>
                <Field label="Valid (days)">
                  <Input type="number" value={validDays} onChange={n(setValidDays, 1)} />
                </Field>
              </Row>

              <details>
                <summary className={page.summary}>Edit wording for this quote</summary>
                <Stack gap={4} style={{ marginTop: 12 }}>
                  <Field label="Not included">
                    <Textarea rows={4} value={exclusions} onChange={(e) => setExclusions(e.target.value)} />
                  </Field>
                  <Field label="Terms">
                    <Textarea rows={4} value={terms} onChange={(e) => setTerms(e.target.value)} />
                  </Field>
                </Stack>
              </details>
            </Stack>
          </form>
        </Card>

        <div className={styles.stage}>
          <QuoteDocument ref={printRef} data={data} />
        </div>
      </div>
    </div>
  );
}

export default function QuoteBuilder({ id }: { id: string }) {
  const { project, isLoading } = useProjectLoader(id);
  const { agency, exists, loading } = useAgency();

  if (isLoading || loading) return <main className={page.main}>Loading</main>;
  if (!project)
    return (
      <main className={page.main}>
        Package not found. <Link href="/packages">Back to packages</Link>
      </main>
    );
  return <Builder project={project} agency={agency} hasAgency={exists} />;
}
