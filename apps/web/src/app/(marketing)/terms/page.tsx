import { Legal } from '@/components/marketing/Legal';
import { pageMeta, toMetadata } from '@/seo';

const meta = pageMeta({
  path: '/terms/',
  title: 'Terms of use',
  description: 'The rules for using Parao: what you can do, what we promise, payments and cancellation.',
});
export const metadata = toMetadata(meta);

const sections = [
  {
    heading: 'Using Parao',
    body: [
      'Parao helps tour operators make and send trip quotes. You must be able to enter into a contract and must give accurate agency details.',
      'You are responsible for what is in your quotes: prices, inclusions, availability and taxes. A quote made in Parao is your offer to your customer, not ours.',
    ],
  },
  {
    heading: 'Your content',
    body: [
      'You keep ownership of your packages, photos and quotes. You allow us to store and show them as needed to run the service, including the public quote link you choose to send.',
    ],
  },
  {
    heading: 'Plans and payments',
    body: [
      'The Free plan includes 5 quotes a month. Pro is billed monthly in rupees, with GST added where it applies. You can cancel at any time and keep access until the end of the period you paid for.',
      'If a payment fails we will tell you and give you a few days before limiting your account. Your data is not deleted because of a late payment.',
    ],
  },
  {
    heading: 'Refunds',
    body: [
      'If Parao does not work for you, ask within 7 days of your first payment and we will refund it in full. The full rules are on the Refunds and cancellation page.',
    ],
  },
  {
    heading: 'What we do not promise',
    body: [
      'We work to keep Parao available but cannot promise it will never be down. We are not liable for lost bookings or indirect losses. Our total liability is limited to what you paid us in the previous three months.',
    ],
  },
  {
    heading: 'Changes and governing law',
    body: ['We may update these terms and will tell you about material changes. These terms are governed by the laws of India.'],
  },
];

export default function Terms() {
  return <Legal meta={meta} title="Terms of use" updated="1 December 2026" sections={sections} />;
}
