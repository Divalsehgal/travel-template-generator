import { Legal } from '@/components/marketing/Legal';
import { BUSINESS as b, pageMeta, toMetadata } from '@/seo';

const meta = pageMeta({
  path: '/contact/',
  title: 'Contact us',
  description: 'How to reach Parao for support, billing questions and privacy requests, and who runs it.',
});
export const metadata = toMetadata(meta);

const sections = [
  {
    heading: 'Support and billing',
    body: [
      `Email ${b.email} or call ${b.phone}. We reply within ${b.replyHours} hours on working days. Include the email you sign in with so we can find your account.`,
    ],
  },
  {
    heading: 'Who runs Parao',
    body: [`${b.legalName}, a ${b.type.toLowerCase()}. Registered address: ${b.address}. GSTIN: ${b.gstin}.`],
  },
  {
    heading: 'Privacy complaints',
    body: [
      `Our grievance officer is ${b.grievanceOfficer}. Write to ${b.email} with “Privacy” in the subject. We acknowledge within 48 hours and resolve within 30 days.`,
    ],
  },
];

export default function Contact() {
  return <Legal meta={meta} title="Contact us" updated="1 December 2026" sections={sections} />;
}
