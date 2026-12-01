import Link from 'next/link';
import { Button } from '@parao/ui';
import { LiveQuote } from '@/components/marketing/LiveQuote';
import { Faq } from '@/components/marketing/Faq';
import { Ridges } from '@/components/marketing/Ridges';
import { JsonLd, SITE_DESCRIPTION, SITE_FAQ, faqJsonLd, graph, pageMeta, softwareJsonLd, toMetadata, websiteJsonLd } from '@/seo';

export const metadata = toMetadata(pageMeta({ path: '/', title: 'Parao: travel quotation maker for tour operators', description: SITE_DESCRIPTION }));

const jsonLd = graph(websiteJsonLd(), softwareJsonLd(), faqJsonLd(SITE_FAQ));

const FACTS = [
  { term: 'The itinerary', text: 'Every day on its own line, with a title and a short description. Days never split across pages.' },
  { term: 'The price', text: 'Rate per person, travellers, discount and GST, with a clear total and the advance to pay now.' },
  { term: 'What is and is not included', text: 'Two lists side by side, so there are no arguments about meals or permits later.' },
  { term: 'Terms and validity', text: 'Your standard terms, a valid-till date and your GSTIN, set once and printed on every quote.' },
];
// The first fact is the dusk tile; the grid alternates wide and narrow so the row does not read as a template
const FACT_TILE = [
  'border-scene-top bg-scene-top text-on-scene md:col-span-4',
  'border-line bg-surface md:col-span-2',
  'border-line bg-surface md:col-span-3',
  'border-line bg-surface md:col-span-3',
];

const STEPS = [
  { title: 'Pick the package.', text: 'Your trips are saved, with their days and prices.' },
  { title: 'Enter the enquiry.', text: 'Name, WhatsApp number, travellers and start date. The quote updates as you type.' },
  { title: 'Send it.', text: 'Open WhatsApp with the message ready, or download the PDF. The customer accepts from the link.' },
];

const SECTION = 'mx-auto max-w-page px-6 pt-24';
const SECTION_TITLE = 'max-w-120 text-2xl tracking-tight';

export default function Landing() {
  return (
    <main id="main">
      <JsonLd data={jsonLd} />

      {/* The hero is a dusk scene: a sky that warms toward the horizon, ridges, and the quote rising from the bottom edge */}
      <div className="px-4">
        <div className="relative mx-auto mt-4 max-w-page overflow-hidden rounded-xl bg-scene-mid bg-linear-to-b from-scene-top via-scene-mid via-60% to-scene-glow/40 text-on-scene">
          <span className="pointer-events-none absolute right-0 bottom-0 size-3/4 bg-radial from-scene-glow/55 to-transparent to-70%" aria-hidden="true" />
          <Ridges />
          <section className="relative z-1 grid items-end gap-8 px-6 pt-12 lg:grid-cols-11 lg:gap-12 lg:px-12 lg:pt-16">
            <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:pb-12">
              <h1 className="text-hero tracking-tight">Quote the trip before they ask someone else.</h1>
              <p className="max-w-120 text-lg text-on-scene-soft">
                Pick a package, enter the enquiry, and send a proper quote: day-by-day itinerary, price with GST, the advance to hold the slot, terms, and a
                link your customer can accept. About a minute.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Button variant="accent" size="lg" href="/login">
                  Make your first quote
                </Button>
                <Link
                  href="/pricing"
                  className="px-1 py-2 font-medium text-on-scene underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-scene"
                >
                  See pricing
                </Link>
              </div>
              <small className="text-on-scene">Free for 5 quotes a month. No card needed.</small>
            </div>
            {/* The quote hangs over the ridges and is cut off by the bottom of the scene, as if it keeps going */}
            <div className="relative max-h-105 min-w-0 overflow-hidden rounded-t-xl shadow-pop lg:col-span-6 lg:max-h-130">
              <LiveQuote />
            </div>
          </section>
        </div>
      </div>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>What goes in every quote</h2>
        <dl className="mt-10 grid gap-4 md:grid-cols-6">
          {FACTS.map((f, i) => (
            <div key={f.term} className={`rounded-xl border p-8 ${FACT_TILE[i]}`}>
              <dt className="mb-3 font-display text-lg font-semibold">{f.term}</dt>
              <dd className={`m-0 max-w-120 ${i === 0 ? 'text-on-scene-soft' : 'text-fg-muted'}`}>{f.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>From enquiry to sent</h2>
        <ol className="relative mt-12 grid list-none gap-10 p-0 before:absolute before:inset-y-4 before:left-3.75 before:border-l-2 before:border-dashed before:border-line-strong">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative flex max-w-160 gap-6 text-lg text-fg-muted">
              <span
                className="z-1 -m-1 box-content grid size-8 flex-none place-items-center rounded-full border-4 border-canvas bg-accent font-bold text-on-accent"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span>
                <strong className="block font-display text-xl font-semibold text-fg">{step.title}</strong> {step.text}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>Built for how trips are sold here</h2>
        <p className="mt-4 max-w-160 text-lg text-fg-muted">
          Quotes go out on WhatsApp, amounts are in rupees with GST, and a slot is held by an advance. Parao is shaped around that: the message is written for
          you, the numbers are formatted the Indian way, and the advance is on the page.
        </p>
      </section>

      <section className={SECTION}>
        <h2 className={SECTION_TITLE}>Questions</h2>
        <Faq items={SITE_FAQ} />
      </section>

      <div className="px-4">
        <section className="relative mx-auto mt-24 mb-6 flex max-w-page flex-wrap items-center justify-between gap-6 overflow-hidden rounded-xl bg-linear-to-b from-scene-top to-scene-mid px-6 pt-16 pb-36 text-on-scene sm:px-12">
          <Ridges />
          <h2 className="relative z-1 max-w-100 text-2xl">Send your first quote today.</h2>
          <Button className="relative z-1" variant="accent" size="lg" href="/login">
            Start free
          </Button>
        </section>
      </div>
    </main>
  );
}
