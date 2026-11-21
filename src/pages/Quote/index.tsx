import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Shell from '../../components/Shell';
import QuoteDocument from '../../components/QuoteDocument';
import { useQuotePrint } from '../../hooks/useQuotePrint';
import { useProjects } from '../../hooks/useFirestoreProjects';
import { useProjectLoader } from '../../hooks/useProjectLoader';
import { useAgency } from '../../hooks/useAgency';
import { useQuotes } from '../../hooks/useQuotes';
import { computeTotals, shareUrl, whatsappLink, type Agency, type QuoteData, type QuoteStatus } from '../../types/quote';
import type { Project } from '../../types/project';
import ui from '../../styles/ui.module.scss';
import styles from './styles.module.scss';

function Builder({ project, agency, hasAgency }: { project: Project; agency: Agency; hasAgency: boolean }) {
  const { updateProject } = useProjects();
  const { add, update } = useQuotes();
  const printRef = useRef<HTMLDivElement>(null);
  const [today] = useState(() => new Date());
  const [number] = useState(() => `Q-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${String(Date.now()).slice(-3)}`);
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
    pax, startDate: startDate || undefined, rate, discount, gstPct, advancePct, exclusions, terms, agency,
    trip: { title: project.title, location: project.location, duration: project.duration, image: project.image, itinerary: project.itinerary, inclusions: project.inclusions },
  };
  const ready = name.trim() !== '' && rate > 0;
  const print = useQuotePrint(printRef, data);

  // First action creates the record; later ones update it, so one quote is never saved twice.
  const persist = async (status: QuoteStatus) => {
    const patch = { ...data, projectId: project.id, total: computeTotals(data).total };
    if (qid) { await update(qid, status === 'sent' ? { ...patch, status } : patch); return qid; }
    const id = await add({ ...patch, status });
    setQid(id);
    return id;
  };

  const sendWhatsApp = async () => {
    const w = window.open('', '_blank'); // opened first so the browser doesn't treat it as a popup
    const id = await persist('sent');
    if (w) w.location.href = whatsappLink(data, shareUrl(id));
  };
  const download = async () => { await persist('draft'); print(); };

  const n = (set: (v: number) => void, min = 0) => (e: React.ChangeEvent<HTMLInputElement>) => set(Math.max(Number(e.target.value) || 0, min));

  return (
    <Shell>
      <div className={ui.wide}>
        <div className={ui.head}>
          <h1>Quote for {project.title}</h1>
          <div className={ui.row} style={{ gap: 8 }}>
            <button className={ui.btn} disabled={!ready} onClick={download}>Download PDF</button>
            <button className={ui.btnPrimary} disabled={!ready || !phone.replace(/\D/g, '')} onClick={sendWhatsApp}>Send on WhatsApp</button>
          </div>
        </div>
        {!hasAgency && <div className={ui.notice}>Your agency name and contact are blank on this quote. <Link to="/settings">Set up agency</Link></div>}

        <div className={styles.layout}>
          <form className={`${ui.card} ${ui.stack} ${styles.form}`} onSubmit={e => e.preventDefault()}>
            <strong>Enquiry</strong>
            <label className={ui.field}>Name<input value={name} onChange={e => setName(e.target.value)} /></label>
            <label className={ui.field}>WhatsApp number<input value={phone} inputMode="tel" onChange={e => setPhone(e.target.value)} /></label>
            <div className={ui.row}>
              <label className={ui.field}>Travellers<input type="number" min={1} value={pax} onChange={n(setPax, 1)} /></label>
              <label className={ui.field}>Start date<input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></label>
            </div>

            <strong>Price</strong>
            <div className={ui.row}>
              <label className={ui.field}>Per person (₹)<input type="number" value={rate || ''} onChange={n(setRate)} /></label>
              <label className={ui.field}>Discount (₹)<input type="number" value={discount || ''} onChange={n(setDiscount)} /></label>
            </div>
            {rate > 0 && rate !== project.price && (
              <button type="button" className={ui.btnText} onClick={() => updateProject(project.id, { price: rate })}>Save ₹{rate} as the package price</button>
            )}
            <div className={ui.row}>
              <label className={ui.field}>GST %<input type="number" value={gstPct} onChange={n(setGstPct)} /></label>
              <label className={ui.field}>Advance %<input type="number" value={advancePct} onChange={n(setAdvancePct)} /></label>
              <label className={ui.field}>Valid (days)<input type="number" value={validDays} onChange={n(setValidDays, 1)} /></label>
            </div>

            <details>
              <summary className={ui.muted}>Edit wording for this quote</summary>
              <div className={ui.stack} style={{ marginTop: 12 }}>
                <label className={ui.field}>Not included<textarea rows={4} value={exclusions} onChange={e => setExclusions(e.target.value)} /></label>
                <label className={ui.field}>Terms<textarea rows={4} value={terms} onChange={e => setTerms(e.target.value)} /></label>
              </div>
            </details>
          </form>

          <div className={styles.stage}><QuoteDocument ref={printRef} data={data} /></div>
        </div>
      </div>
    </Shell>
  );
}

export default function Quote(): React.JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { project, isLoading } = useProjectLoader(id);
  const { agency, exists, loading } = useAgency();

  if (isLoading || loading) return <Shell><main className={ui.main}>Loading</main></Shell>;
  if (!project) return <Shell><main className={ui.main}>Package not found. <Link to="/projects">Back to packages</Link></main></Shell>;
  return <Builder project={project} agency={agency} hasAgency={exists} />;
}
