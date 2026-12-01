import { agencyWhatsappLink, telLink, type Agency } from '@parao/quote';
import { Button } from '@parao/ui';

/** How a customer reaches the agency from their quote. Shows only the channels the agency has filled in. */
export default function AgencyContact({ agency, tripTitle }: { agency: Agency; tripTitle: string }) {
  if (!agency.phone && !agency.email) return null;
  return (
    <section className="mb-4 flex flex-wrap items-center gap-3" aria-label={`Contact ${agency.name}`}>
      <p className="text-fg-muted">Questions about this quote?</p>
      <div className="flex flex-wrap gap-2">
        {agency.phone && (
          <>
            <Button href={telLink(agency.phone)}>Call {agency.name}</Button>
            <Button external href={agencyWhatsappLink(agency, tripTitle)}>
              WhatsApp
            </Button>
          </>
        )}
        {agency.email && <Button href={`mailto:${agency.email}?subject=${encodeURIComponent(`Quote for ${tripTitle}`)}`}>Email</Button>}
      </div>
    </section>
  );
}
