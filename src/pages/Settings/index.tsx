import { useState } from 'react';
import Shell from '../../components/Shell';
import ImageUpload from '../../components/ImageUpload';
import { useAgency } from '../../hooks/useAgency';
import type { Agency } from '../../types/quote';
import ui from '../../styles/ui.module.scss';

export default function Settings() {
  const { agency, loading, save } = useAgency();
  if (loading) return <Shell><main className={ui.main}>Loading</main></Shell>;
  return <Form agency={agency} save={save} />;
}

function Form({ agency, save }: { agency: Agency; save: (a: Agency) => Promise<void> }) {
  const [a, setA] = useState<Agency>(agency);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Agency>(k: K, v: Agency[K]) => setA(x => ({ ...x, [k]: v }));
  const text = (k: 'name' | 'phone' | 'email' | 'website' | 'gstin', label: string) => (
    <label className={ui.field}>{label}
      <input value={a[k] ?? ''} onChange={e => set(k, e.target.value)} />
    </label>
  );
  const num = (k: 'gstPct' | 'advancePct' | 'validDays', label: string) => (
    <label className={ui.field}>{label}
      <input type="number" min={0} value={a[k]} onChange={e => set(k, Number(e.target.value) || 0)} />
    </label>
  );

  return (
    <Shell>
      <main className={ui.main}>
        <div className={ui.head}>
          <h1>Agency</h1>
          <button
            className={ui.btnPrimary}
            disabled={!a.name.trim()}
            onClick={async () => { await save(a); setSaved(true); setTimeout(() => setSaved(false), 2000); }}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
        <p className={ui.muted}>Set once. Every quote uses these, and you can still change them on a single quote.</p>

        <div className={ui.stack}>
          <section className={`${ui.card} ${ui.stack}`}>
            <strong>On every quote</strong>
            {text('name', 'Agency name')}
            <div className={ui.row}>{text('phone', 'Phone')}{text('email', 'Email')}</div>
            <div className={ui.row}>{text('website', 'Website')}{text('gstin', 'GSTIN (optional)')}</div>
            <div className={ui.row}>
              <label className={ui.field}>Brand colour
                <input type="color" value={a.color} onChange={e => set('color', e.target.value)} />
              </label>
              <div className={ui.field}>Logo
                <ImageUpload value={a.logo} onChange={(v: string) => set('logo', v)} label="Add logo" aspect={1} format="image/png" maxWidth={240} />
              </div>
            </div>
          </section>

          <section className={`${ui.card} ${ui.stack}`}>
            <strong>Defaults for new quotes</strong>
            <div className={ui.row}>{num('gstPct', 'GST %')}{num('advancePct', 'Advance %')}{num('validDays', 'Valid for (days)')}</div>
            <label className={ui.field}>Not included, one per line
              <textarea rows={4} value={a.exclusions} onChange={e => set('exclusions', e.target.value)} />
            </label>
            <label className={ui.field}>Terms, one per line
              <textarea rows={4} value={a.terms} onChange={e => set('terms', e.target.value)} />
            </label>
          </section>
        </div>
      </main>
    </Shell>
  );
}
