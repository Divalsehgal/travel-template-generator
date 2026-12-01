import { fmtDate, inr, type QuoteRecord } from '@parao/quote';
import { RowLink, StatusPill } from '@parao/ui';

/** The five newest quotes, so the latest work is one click away. */
export default function RecentQuotes({ quotes }: { quotes: QuoteRecord[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left text-xs text-fg-subtle">
            <th scope="col" className="h-9 px-4 font-normal">
              Customer
            </th>
            <th scope="col" className="px-4 font-normal">
              Created
            </th>
            <th scope="col" className="px-4 font-normal">
              Status
            </th>
            <th scope="col" className="px-4 text-right font-normal">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {quotes.slice(0, 5).map((q) => (
            <tr key={q.id} className="relative border-b border-line-subtle transition-colors duration-fast last:border-b-0 hover:bg-canvas">
              <td className="h-12 px-4">
                <RowLink href={`/quotes/${q.id}`} className="font-medium">
                  {q.customer.name}
                </RowLink>
                <span className="block max-w-70 truncate text-xs text-fg-subtle">{q.trip.title}</span>
              </td>
              <td className="px-4 whitespace-nowrap text-fg-muted tabular-nums">{fmtDate(q.createdAt)}</td>
              <td className="px-4">
                <StatusPill status={q.status} />
              </td>
              <td className="px-4 text-right font-medium whitespace-nowrap tabular-nums">{inr(q.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
