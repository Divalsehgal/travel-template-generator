import PublicQuote from '@/features/PublicQuote';

// A customer's private link: never indexed, never listed.
export const metadata = { title: 'Your quote', robots: { index: false, follow: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PublicQuote id={id} />;
}
