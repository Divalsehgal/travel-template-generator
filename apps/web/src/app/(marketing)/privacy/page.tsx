import { Legal } from '@/components/marketing/Legal';
import { pageMeta, toMetadata } from '@/seo';

const meta = pageMeta({
  path: '/privacy/',
  title: 'Privacy policy',
  description: 'What Parao stores about you and your customers, who can see it, and how to have it deleted.',
});
export const metadata = toMetadata(meta);

const sections = [
  {
    heading: 'What we store',
    body: [
      'Your Google account name, email and profile photo, used to sign you in. We never see your Google password.',
      'What you create: your agency details, packages, photos, and the quotes you make, including each customer’s name, WhatsApp number and trip dates.',
      'If you join the waitlist, the email address you enter.',
    ],
  },
  {
    heading: 'Who can see it',
    body: [
      'Your packages and quotes are private to your account.',
      'When you send a quote, a copy is published at a link that anyone holding the link can open. It shows the itinerary, price and your agency details. It does not include the customer’s phone number.',
      'We do not sell your data or your customers’ data, and we do not use it for advertising.',
    ],
  },
  {
    heading: 'Services we rely on',
    body: [
      'Google Firebase stores accounts and data. Cloudinary stores the photos you upload. Payments, when they open, are handled by Razorpay, and we do not store card details.',
      'Product analytics, if you allow them, count steps such as signing up and sending a first quote. They do not record what you type into a quote.',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'You can edit or delete any package or quote at any time. To delete your account and everything in it, email us from the address on your account.',
      'You can say no to analytics in the banner, and the app works the same.',
    ],
  },
  {
    heading: 'Your customers',
    body: [
      'You are responsible for having your customers’ permission to message them on WhatsApp. Parao only opens WhatsApp with the message ready; you send it.',
    ],
  },
];

export default function Privacy() {
  return <Legal meta={meta} title="Privacy policy" updated="30 November 2026" sections={sections} />;
}
