import { Legal } from '@/components/marketing/Legal';
import { BUSINESS as b, pageMeta, toMetadata } from '@/seo';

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
      'Google Firebase stores accounts and data. Cloudinary stores the photos you upload. Payments are handled by Razorpay, and we do not store card details. We keep only your plan status and renewal date.',
      'Plausible counts steps such as creating a package or sending a quote. It uses no cookies and records no names, numbers or amounts.',
    ],
  },
  {
    heading: 'Your choices',
    body: [
      'You can edit or delete any package or quote at any time.',
      `You can ask to see, correct or delete your data. Email ${b.email} from the address on your account and we act within 30 days. Deleting your account removes your packages, quotes and photos; payment records we must keep by law stay for up to 8 years.`,
      'You can block analytics with any content blocker, and the app works the same.',
    ],
  },
  {
    heading: 'How long we keep it, and where',
    body: [
      'We keep your data while your account is open and delete it within 30 days of a deletion request. Backups clear within 90 days.',
      'Data is stored on Google and Cloudinary servers, which may be outside India. Parao is meant for adults running a business; it is not for children under 18.',
    ],
  },
  {
    heading: 'Questions and complaints',
    body: [`Write to ${b.email}. Our grievance officer is ${b.grievanceOfficer}; see the Contact page for how fast we reply.`],
  },
  {
    heading: 'Your customers',
    body: [
      'You are responsible for having your customers’ permission to message them on WhatsApp. Parao only opens WhatsApp with the message ready; you send it.',
    ],
  },
];

export default function Privacy() {
  return <Legal meta={meta} title="Privacy policy" updated="1 December 2026" sections={sections} />;
}
