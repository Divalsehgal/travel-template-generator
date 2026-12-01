import { fmtDate, inr, lines } from '@parao/quote';
import { DAY, DAY_NUMBER, DAY_TEXT, FACTS, FOOT, LISTS, LOGO, SHEET, TERMS } from './shared';
import type { Template, TemplateProps } from './types';

function Sheet({ q, totals: t, dates, days: n, ref }: TemplateProps) {
  const a = q.agency;

  return (
    // eslint-disable-next-line no-restricted-syntax -- the agency's own brand colour, set per quote
    <div ref={ref} data-theme="light" className={`${SHEET} pb-12`} style={{ ['--accent' as string]: a.color }}>
      <header className="bg-(--accent) px-13 pt-10 pb-12 text-surface">
        <span className="inline-flex items-center gap-2 font-semibold">
          {a.logo && <img className={LOGO} src={a.logo} alt="" />}
          {a.name}
        </span>
        <p className="mt-0.5 mb-3.5 text-xs opacity-85">Quotation {q.number}</p>
        <h2 className="m-0 font-display text-2xl/tight font-bold text-surface">{q.trip.title}</h2>
        <p className="mt-1.5">{[q.trip.location, q.trip.duration].filter(Boolean).join('  ·  ')}</p>
      </header>

      {q.trip.image && <img className="block h-53 w-full break-inside-avoid object-cover" src={q.trip.image} alt="" />}

      <dl className={`${FACTS} mx-13 py-3.5`}>
        <div>
          <dt>Prepared for</dt>
          <dd>{q.customer.name || 'Your group'}</dd>
        </div>
        <div>
          <dt>Travellers</dt>
          <dd>{q.pax}</dd>
        </div>
        <div>
          <dt>Dates</dt>
          <dd>{dates}</dd>
        </div>
        <div>
          <dt>Valid till</dt>
          <dd>{fmtDate(q.validTill)}</dd>
        </div>
      </dl>

      <section className="mx-13 break-inside-avoid rounded-md bg-fg px-4 py-3 text-surface" aria-label="Price breakdown">
        <dl className="m-0 tabular-nums [&_dd]:m-0">
          <div className="flex justify-between py-1">
            <dt>
              {inr(q.rate)} × {q.pax} traveller{q.pax > 1 ? 's' : ''}
            </dt>
            <dd>{inr(t.subtotal)}</dd>
          </div>
          {q.discount > 0 && (
            <div className="flex justify-between py-1">
              <dt>Discount</dt>
              <dd>− {inr(q.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between py-1">
            <dt>GST {q.gstPct}%</dt>
            <dd>{inr(t.gst)}</dd>
          </div>
          <div className="my-1 flex justify-between border-y border-surface/25 py-2 font-display text-lg">
            <dt>Total</dt>
            <dd>{inr(t.total)}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt>Pay now to hold the slot ({q.advancePct}%)</dt>
            <dd>{inr(t.advance)}</dd>
          </div>
        </dl>
      </section>

      <h2 className="mx-13 mt-5 mb-2 break-after-avoid font-display text-md font-bold text-(--accent)">
        Itinerary · {n} day{n > 1 ? 's' : ''}
      </h2>
      {q.trip.itinerary.map((d, i) => (
        <div key={d.title} className={`${DAY} mx-13`}>
          <span className={DAY_NUMBER}>Day {i + 1}</span>
          <div>
            <strong>{d.title}</strong>
            {d.description && <p className={DAY_TEXT}>{d.description}</p>}
          </div>
        </div>
      ))}

      <div className={`${LISTS} mx-13`}>
        <div>
          <h2 className="mt-5 mb-2 break-after-avoid font-display text-md font-bold text-(--accent)">Included</h2>
          <ul>
            {q.trip.inclusions.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mt-5 mb-2 break-after-avoid font-display text-md font-bold text-(--accent)">Not included</h2>
          <ul>
            {lines(q.exclusions).map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`${TERMS} mx-13`}>
        <h2 className="mt-5 mb-2 break-after-avoid font-display text-md font-bold text-fg">Terms</h2>
        <ul>
          {lines(q.terms).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>

      <footer className={`${FOOT} mx-13`}>{[a.phone, a.email, a.website, a.gstin && `GSTIN ${a.gstin}`].filter(Boolean).join('  ·  ')}</footer>
    </div>
  );
}

export const sunset: Template = { label: 'Sunset', Sheet };
