import { fmtDate, inr, lines } from '@parao/quote';
import { DAY, DAY_NUMBER, DAY_TEXT, FACTS, FOOT, LISTS, LOGO, SHEET, TERMS } from './shared';
import type { Template, TemplateProps } from './types';

function Sheet({ q, totals: t, dates, days: n, ref }: TemplateProps) {
  const a = q.agency;

  return (
    // eslint-disable-next-line no-restricted-syntax -- the agency's own brand colour, set per quote
    <div ref={ref} data-theme="light" className={`${SHEET} px-13 pt-11 pb-15 print:p-0`} style={{ ['--accent' as string]: a.color }}>
      {/* A table, because browsers repeat thead/tfoot on every printed page */}
      <table className="w-full border-collapse">
        <thead className="table-header-group">
          <tr>
            <td>
              <div className="mb-4 flex items-center justify-between border-b border-line pb-2 text-xs text-fg-subtle">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-fg">
                  {a.logo && <img className={LOGO} src={a.logo} alt="" />}
                  {a.name}
                </span>
                <span>Quotation {q.number}</span>
              </div>
            </td>
          </tr>
        </thead>

        <tfoot className="table-footer-group">
          <tr>
            <td>
              <div className={FOOT}>{[a.phone, a.email, a.website, a.gstin && `GSTIN ${a.gstin}`].filter(Boolean).join('  ·  ')}</div>
            </td>
          </tr>
        </tfoot>

        <tbody>
          <tr>
            <td>
              {q.trip.image && <img className="mb-4 block h-49 w-full break-inside-avoid rounded-md object-cover" src={q.trip.image} alt="" />}

              <h2 className="m-0 text-xl/tight font-semibold text-(--accent)">{q.trip.title}</h2>
              <p className="mt-1 mb-4 text-fg-subtle">{[q.trip.location, q.trip.duration].filter(Boolean).join('  ·  ')}</p>

              <dl className={`${FACTS} mb-5 border-y border-line py-3`}>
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

              <table className="w-full border-collapse break-inside-avoid tabular-nums" aria-label="Price breakdown">
                <tbody>
                  <tr>
                    <th scope="row" className="border-b border-line py-1.5 text-left font-normal">
                      {inr(q.rate)} × {q.pax} traveller{q.pax > 1 ? 's' : ''}
                    </th>
                    <td className="border-b border-line py-1.5 text-right">{inr(t.subtotal)}</td>
                  </tr>
                  {q.discount > 0 && (
                    <tr>
                      <th scope="row" className="border-b border-line py-1.5 text-left font-normal">
                        Discount
                      </th>
                      <td className="border-b border-line py-1.5 text-right">− {inr(q.discount)}</td>
                    </tr>
                  )}
                  <tr>
                    <th scope="row" className="border-b border-line py-1.5 text-left font-normal">
                      GST {q.gstPct}%
                    </th>
                    <td className="border-b border-line py-1.5 text-right">{inr(t.gst)}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="border-b border-line py-2.5 text-left text-lg font-semibold text-(--accent)">
                      Total
                    </th>
                    <td className="border-b border-line py-2.5 text-right text-lg font-semibold text-(--accent)">{inr(t.total)}</td>
                  </tr>
                  <tr>
                    <th scope="row" className="border-b border-line py-1.5 text-left font-normal">
                      Pay now to hold the slot ({q.advancePct}%)
                    </th>
                    <td className="border-b border-line py-1.5 text-right">{inr(t.advance)}</td>
                  </tr>
                </tbody>
              </table>

              <h2 className="mt-5 mb-2 break-after-avoid text-md font-semibold text-(--accent)">
                Itinerary · {n} day{n > 1 ? 's' : ''}
              </h2>
              {q.trip.itinerary.map((d, i) => (
                <div key={d.title} className={DAY}>
                  <span className={DAY_NUMBER}>Day {i + 1}</span>
                  <div>
                    <strong>{d.title}</strong>
                    {d.description && <p className={DAY_TEXT}>{d.description}</p>}
                  </div>
                </div>
              ))}

              <div className={LISTS}>
                <div>
                  <h2 className="mt-5 mb-2 break-after-avoid text-md font-semibold text-(--accent)">Included</h2>
                  <ul>
                    {q.trip.inclusions.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="mt-5 mb-2 break-after-avoid text-md font-semibold text-(--accent)">Not included</h2>
                  <ul>
                    {lines(q.exclusions).map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={TERMS}>
                <h2 className="mt-5 mb-2 break-after-avoid text-md font-semibold text-fg">Terms</h2>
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

export const classic: Template = { label: 'Classic', Sheet };
