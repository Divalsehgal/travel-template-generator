import Link from 'next/link';
import { Button } from '@parao/ui';
import { LiveQuote } from '@/components/marketing/LiveQuote';
import { Faq } from '@/components/marketing/Faq';
import { Ridges } from '@/components/marketing/Ridges';
import { JsonLd, SITE_DESCRIPTION, SITE_FAQ, faqJsonLd, graph, pageMeta, softwareJsonLd, toMetadata, websiteJsonLd } from '@/seo';
import closing from './closing.module.scss';
import styles from './landing.module.scss';

export const metadata = toMetadata(pageMeta({ path: '/', title: 'Parao: travel quotation maker for tour operators', description: SITE_DESCRIPTION }));

const jsonLd = graph(websiteJsonLd(), softwareJsonLd(), faqJsonLd(SITE_FAQ));

export default function Landing() {
  return (
    <main id="main">
      <JsonLd data={jsonLd} />

      <div className={styles.stage}>
        <Ridges />
        <section className={styles.hero}>
          <div className={styles.copy}>
            <h1>Quote the trip before they ask someone else.</h1>
            <p>
              Pick a package, enter the enquiry, and send a proper quote: day-by-day itinerary, price with GST, the advance to hold the slot, terms, and a link
              your customer can accept. About a minute.
            </p>
            <div className={styles.actions}>
              <Button variant="accent" size="lg" href="/login">
                Make your first quote
              </Button>
              <Link href="/pricing" className={styles.quiet}>
                See pricing
              </Link>
            </div>
            <small>Free for 5 quotes a month. No card needed.</small>
          </div>
          <div className={styles.demo}>
            <LiveQuote />
          </div>
        </section>
      </div>

      <section className={styles.section}>
        <h2>What goes in every quote</h2>
        <dl className={styles.facts}>
          <div>
            <dt>The itinerary</dt>
            <dd>Every day on its own line, with a title and a short description. Days never split across pages.</dd>
          </div>
          <div>
            <dt>The price</dt>
            <dd>Rate per person, travellers, discount and GST, with a clear total and the advance to pay now.</dd>
          </div>
          <div>
            <dt>What is and is not included</dt>
            <dd>Two lists side by side, so there are no arguments about meals or permits later.</dd>
          </div>
          <div>
            <dt>Terms and validity</dt>
            <dd>Your standard terms, a valid-till date and your GSTIN, set once and printed on every quote.</dd>
          </div>
        </dl>
      </section>

      <section className={styles.section}>
        <h2>From enquiry to sent</h2>
        <ol className={styles.steps}>
          <li>
            <span>
              <strong>Pick the package.</strong> Your trips are saved, with their days and prices.
            </span>
          </li>
          <li>
            <span>
              <strong>Enter the enquiry.</strong> Name, WhatsApp number, travellers and start date. The quote updates as you type.
            </span>
          </li>
          <li>
            <span>
              <strong>Send it.</strong> Open WhatsApp with the message ready, or download the PDF. The customer accepts from the link.
            </span>
          </li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2>Built for how trips are sold here</h2>
        <p className={styles.lede}>
          Quotes go out on WhatsApp, amounts are in rupees with GST, and a slot is held by an advance. Parao is shaped around that: the message is written for
          you, the numbers are formatted the Indian way, and the advance is on the page.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Questions</h2>
        <Faq items={SITE_FAQ} />
      </section>

      <section className={closing.band}>
        <Ridges />
        <h2>Send your first quote today.</h2>
        <Button variant="accent" size="lg" href="/login">
          Start free
        </Button>
      </section>
    </main>
  );
}
