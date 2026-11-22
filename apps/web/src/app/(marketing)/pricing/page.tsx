import { Button, Card } from '@parao/ui';
import { WaitlistForm } from '@/components/marketing/WaitlistForm';
import { JsonLd, breadcrumbJsonLd, graph, pageMeta, toMetadata, webPageJsonLd } from '@/seo';
import styles from './pricing.module.scss';

const meta = pageMeta({
  path: '/pricing/',
  title: 'Pricing',
  description: 'Parao is free during early access. A Pro plan with no Parao footer, unlimited quotes and costing is planned: join the waitlist.',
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
      <h1>Free while we build it with you.</h1>
      <p className={styles.sub}>Parao does one job. Everything in it today is free during early access.</p>

      <div className={styles.plans}>
        <Card className={styles.plan}>
          <h2>Early access</h2>
          <p className={styles.price}>₹0</p>
          <ul>
            <li>Packages with days, inclusions and price</li>
            <li>Quotes with GST, advance and terms</li>
            <li>PDF that breaks across pages cleanly</li>
            <li>Customer link with accept</li>
            <li>Sent quotes with status</li>
          </ul>
          <Button variant="primary" size="lg" href="/login">
            Start free
          </Button>
        </Card>

        <Card className={`${styles.plan} ${styles.pro}`}>
          <h2>Pro, coming soon</h2>
          <p className={styles.price}>
            ₹799 <span>a month, planned</span>
          </p>
          <ul>
            <li>No Parao footer on your quotes</li>
            <li>Unlimited quotes</li>
            <li>Costing: your cost, markup and margin per trip</li>
            <li>Prices that change with group size</li>
            <li>Team members on one account</li>
          </ul>
          <WaitlistForm />
        </Card>
      </div>
      <p className={styles.note}>
        Price and features are our plan and may change before Pro opens. Joining the waitlist costs nothing and commits you to nothing.
      </p>
    </main>
  );
}
