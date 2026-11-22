import type React from 'react';
import { computeTotals, dayCount, endDate, fmtDate, inr, lines, type QuoteData } from '@parao/quote';
import styles from './styles.module.scss';

export default function QuoteDocument({ data: q, ref }: { data: QuoteData; ref?: React.Ref<HTMLDivElement> }) {
  const t = computeTotals(q);
  const end = endDate(q);
  const a = q.agency;
  const n = dayCount(q);

  return (
    <div ref={ref} className={styles.sheet} style={{ ['--accent' as string]: a.color }}>
      {/* A table, because browsers repeat thead/tfoot on every printed page */}
      <table className={styles.page}>
        <thead className={styles.thead}>
          <tr>
            <td>
              <div className={styles.head}>
                <span className={styles.brand}>
                  {a.logo && <img src={a.logo} alt="" />}
                  {a.name}
                </span>
                <span>Quotation {q.number}</span>
              </div>
            </td>
          </tr>
        </thead>

        <tfoot className={styles.tfoot}>
          <tr>
            <td>
              <div className={styles.foot}>{[a.phone, a.email, a.website, a.gstin && `GSTIN ${a.gstin}`].filter(Boolean).join('  ·  ')}</div>
            </td>
          </tr>
        </tfoot>

        <tbody>
          <tr>
            <td>
              {q.trip.image && <img className={styles.cover} src={q.trip.image} alt="" />}

              <h2 className={styles.title}>{q.trip.title}</h2>
              <p className={styles.sub}>{[q.trip.location, q.trip.duration].filter(Boolean).join('  ·  ')}</p>

              <dl className={styles.facts}>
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
                  <dd>
                    {q.startDate && end
                      ? `${new Date(q.startDate + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} to ${fmtDate(end)}`
                      : 'To be confirmed'}
                  </dd>
                </div>
                <div>
                  <dt>Valid till</dt>
                  <dd>{fmtDate(q.validTill)}</dd>
                </div>
              </dl>

              <table className={styles.price} aria-label="Price breakdown">
                <tbody>
                  <tr>
                    <th scope="row">
                      {inr(q.rate)} × {q.pax} traveller{q.pax > 1 ? 's' : ''}
                    </th>
                    <td>{inr(t.subtotal)}</td>
                  </tr>
                  {q.discount > 0 && (
                    <tr>
                      <th scope="row">Discount</th>
                      <td>− {inr(q.discount)}</td>
                    </tr>
                  )}
                  <tr>
                    <th scope="row">GST {q.gstPct}%</th>
                    <td>{inr(t.gst)}</td>
                  </tr>
                  <tr className={styles.total}>
                    <th scope="row">Total</th>
                    <td>{inr(t.total)}</td>
                  </tr>
                  <tr>
                    <th scope="row">Pay now to hold the slot ({q.advancePct}%)</th>
                    <td>{inr(t.advance)}</td>
                  </tr>
                </tbody>
              </table>

              <h2>
                Itinerary · {n} day{n > 1 ? 's' : ''}
              </h2>
              {q.trip.itinerary.map((d, i) => (
                <div key={d.title} className={styles.day}>
                  <span>Day {i + 1}</span>
                  <div>
                    <strong>{d.title}</strong>
                    {d.description && <p>{d.description}</p>}
                  </div>
                </div>
              ))}

              <div className={styles.lists}>
                <div>
                  <h2>Included</h2>
                  <ul>
                    {q.trip.inclusions.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2>Not included</h2>
                  <ul>
                    {lines(q.exclusions).map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={styles.terms}>
                <h2>Terms</h2>
                <ul>
                  {lines(q.terms).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
