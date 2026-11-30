import { PRO_PRICE, FREE_QUOTES_PER_MONTH, inr } from '@parao/quote';
import { Button, Card } from '@parao/ui';
import { JsonLd, breadcrumbJsonLd, graph, pageMeta, toMetadata, webPageJsonLd } from '@/seo';
import styles from './pricing.module.scss';

const meta = pageMeta({
  path: '/pricing/',
  title: 'Pricing',
  description: `Free for ${FREE_QUOTES_PER_MONTH} quotes a month. Pro is ${inr(PRO_PRICE)} a month for unlimited quotes, with a 7-day refund.`,
});
export const metadata = toMetadata(meta);

const jsonLd = graph(
  webPageJsonLd(meta),
  breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing/' },
  ]),
);

export default function Pricing() {
  return (
    <main id="main" className={styles.page}>
      <JsonLd data={jsonLd} />
      <h1>Free to start. ₹799 when you outgrow it.</h1>
      <p className={styles.sub}>Parao does one job. Make five quotes a month for nothing, and go Pro when you need more.</p>

      <div className={styles.plans}>
        <Card className={styles.plan}>
          <h2>Free</h2>
          <p className={styles.price}>₹0</p>
          <ul>
            <li>{FREE_QUOTES_PER_MONTH} quotes a month</li>
            <li>Packages with days, inclusions and price</li>
            <li>Quotes with GST, advance and terms</li>
            <li>PDF that breaks across pages cleanly</li>
            <li>Customer link with accept</li>
          </ul>
          <Button variant="primary" size="lg" href="/login">
            Start free
          </Button>
        </Card>

        <Card className={`${styles.plan} ${styles.pro}`}>
          <h2>Pro</h2>
          <p className={styles.price}>
            {inr(PRO_PRICE)} <span>a month, GST extra</span>
          </p>
          <ul>
            <li>Unlimited quotes</li>
            <li>Everything in Free</li>
            <li>Cancel any time and keep Pro until the month ends</li>
            <li>Full refund within 7 days of your first payment</li>
          </ul>
          <Button variant="accent" size="lg" href="/login">
            Start free, upgrade in the app
          </Button>
        </Card>
      </div>
      <p className={styles.note}>Pay by UPI, card or netbanking through Razorpay. Parao never sees your card details.</p>
    </main>
  );
}
