import { PRO_PRICE, FREE_QUOTES_PER_MONTH, inr } from '@parao/quote';
import { Button } from '@parao/ui';
import { JsonLd, breadcrumbJsonLd, graph, pageMeta, toMetadata, webPageJsonLd } from '@/seo';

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
    <main id="main" className="mx-auto max-w-page px-6 pt-16">
      <JsonLd data={jsonLd} />
      <h1 className="max-w-160 text-hero tracking-tight">Free to start. ₹799 when you outgrow it.</h1>
      <p className="mt-4 max-w-140 text-lg text-fg-muted">Parao does one job. Make five quotes a month for nothing, and go Pro when you need more.</p>

      <div className="mt-12 grid items-start gap-6 md:grid-cols-11">
        <section className="flex flex-col items-start gap-5 rounded-lg border border-line bg-surface p-8 shadow-sheet md:col-span-5">
          <h2 className="text-lg">Free</h2>
          <p className="font-display text-2xl font-semibold">₹0</p>
          <ul className="m-0 grid list-disc gap-2 pl-5 text-fg-muted">
            <li>{FREE_QUOTES_PER_MONTH} quotes a month</li>
            <li>Packages with days, inclusions and price</li>
            <li>Quotes with GST, advance and terms</li>
            <li>PDF that breaks across pages cleanly</li>
            <li>Customer link with accept</li>
          </ul>
          <Button variant="primary" size="lg" href="/login">
            Start free
          </Button>
        </section>

        <section className="flex flex-col items-start gap-5 rounded-lg border border-scene-top bg-linear-to-b from-scene-top to-scene-mid p-8 text-on-scene shadow-sheet md:col-span-6">
          <h2 className="text-lg">Pro</h2>
          <p className="font-display text-2xl font-semibold">
            {inr(PRO_PRICE)} <span className="font-text text-sm font-normal text-on-scene-soft">a month, GST extra</span>
          </p>
          <ul className="m-0 grid list-disc gap-2 pl-5 text-on-scene-soft">
            <li>Unlimited quotes</li>
            <li>Everything in Free</li>
            <li>Cancel any time and keep Pro until the month ends</li>
            <li>Full refund within 7 days of your first payment</li>
          </ul>
          <Button variant="accent" size="lg" href="/login">
            Start free, upgrade in the app
          </Button>
        </section>
      </div>
      <p className="mt-6 max-w-180 text-sm text-fg-subtle">Pay by UPI, card or netbanking through Razorpay. Parao never sees your card details.</p>
    </main>
  );
}
