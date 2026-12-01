import { Legal } from '@/components/marketing/Legal';
import { BUSINESS as b, pageMeta, toMetadata } from '@/seo';

const meta = pageMeta({
  path: '/refunds/',
  title: 'Refunds and cancellation',
  description: 'How to cancel Pro, when you can get a refund, and how long it takes to reach you.',
});
export const metadata = toMetadata(meta);

const sections = [
  {
    heading: 'Cancelling',
    body: ['You can cancel Pro at any time from Plan and billing. You keep Pro until the end of the month you have paid for, and it does not renew.'],
  },
  {
    heading: 'Refunds',
    body: [
      'Ask within 7 days of your first Pro payment and we refund it in full. After that, payments for a month already started are not refunded.',
      'If you are charged twice, or charged after you cancelled, we refund the extra charge in full whenever you tell us.',
    ],
  },
  {
    heading: 'How a refund reaches you',
    body: [
      `Refunds go back to the card, UPI or bank account you paid with, through Razorpay. Expect 5 to 7 working days after we approve it. To ask, email ${b.email} with the email you sign in with.`,
    ],
  },
  {
    heading: 'Free plan',
    body: ['The Free plan costs nothing, so there is nothing to refund or cancel.'],
  },
];

export default function Refunds() {
  return <Legal meta={meta} title="Refunds and cancellation" updated="1 December 2026" sections={sections} />;
}
