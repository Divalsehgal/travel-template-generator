import { Button, Perforation } from '@/components/ui';
import { LiveQuote } from '@/components/marketing/LiveQuote';
import { Faq, type FaqItem } from '@/components/marketing/Faq';
import styles from './landing.module.scss';

const FAQ: FaqItem[] = [
  { q: 'Does it handle GST?', a: 'Yes. Set your GST rate and GSTIN once. Every quote shows the price, the GST and the total, with amounts written the Indian way, for example ₹3,33,900.' },
  { q: 'Do my customers need an account?', a: 'No. They open a link, read the quote and press Accept. You see when it was opened and when it was accepted.' },
  { q: 'Can I reuse an itinerary?', a: 'That is the point of a package. Write the days, what is included and a price once, then make a quote for each enquiry in under a minute. Changing a package later never changes a quote you already sent.' },
  { q: 'Can I use my own logo and colours?', a: 'Yes. Add your logo and one brand colour in Agency settings and every quote uses them, including the PDF.' },
  { q: 'Will the PDF break across pages badly?', a: 'No. Day entries are never split across pages, the price stays together, and your name and contact repeat at the top and bottom of every page.' },
  { q: 'What does it cost?', a: 'Parao is free during early access. A paid plan for agencies that want no Parao footer on their quotes is planned. Join the waitlist on the pricing page.' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'SoftwareApplication',
      name: 'Parao',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: 'Travel quotation maker for tour operators: itinerary, price with GST and advance, and a link the customer can accept.',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
};

export default function Landing() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className={styles.hero}>
        <div className={styles.copy}>
          <h1>Quote the trip before they ask someone else.</h1>
          <p>
            Pick a package, enter the enquiry, and send a proper quote: day-by-day itinerary, price with GST, the advance to hold the slot, terms, and a link your customer can accept. About a minute.
          </p>
          <div className={styles.actions}>
            <Button variant="accent" size="lg" href="/login">Make your first quote</Button>
            <Button variant="ghost" size="lg" href="/pricing">See pricing</Button>
          </div>
          <small>Free during early access.</small>
        </div>
        <div className={styles.demo}><LiveQuote /></div>
      </section>

      <div className={styles.band}><Perforation /></div>

      <section className={styles.section}>
        <h2>What goes in every quote</h2>
        <dl className={styles.facts}>
          <div><dt>The itinerary</dt><dd>Every day on its own line, with a title and a short description. Days never split across pages.</dd></div>
          <div><dt>The price</dt><dd>Rate per person, travellers, discount and GST, with a clear total and the advance to pay now.</dd></div>
          <div><dt>What is and is not included</dt><dd>Two lists side by side, so there are no arguments about meals or permits later.</dd></div>
          <div><dt>Terms and validity</dt><dd>Your standard terms, a valid-till date and your GSTIN, set once and printed on every quote.</dd></div>
        </dl>
      </section>

      <section className={styles.section}>
        <h2>From enquiry to sent</h2>
        <ol className={styles.steps}>
          <li><span><strong>Pick the package.</strong> Your trips are saved, with their days and prices.</span></li>
          <li><span><strong>Enter the enquiry.</strong> Name, WhatsApp number, travellers and start date. The quote updates as you type.</span></li>
          <li><span><strong>Send it.</strong> Open WhatsApp with the message ready, or download the PDF. The customer accepts from the link.</span></li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2>Built for how trips are sold here</h2>
        <p className={styles.lede}>
          Quotes go out on WhatsApp, amounts are in rupees with GST, and a slot is held by an advance. Parao is shaped around that: the message is written for you, the numbers are formatted the Indian way, and the advance is on the page.
        </p>
      </section>

      <section className={styles.section}>
        <h2>Questions</h2>
        <Faq items={FAQ} />
      </section>

      <section className={styles.cta}>
        <h2>Send your first quote today.</h2>
        <Button variant="accent" size="lg" href="/login">Start free</Button>
      </section>
    </main>
  );
}
