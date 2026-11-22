import PublicQuote from '@/features/PublicQuote';

// A customer's private link: never indexed, never listed.
export const metadata = { title: 'Your quote', robots: { index: false, follow: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }) {
  const [{ id }, { preview }] = await Promise.all([params, searchParams]);
  return <PublicQuote id={id} preview={preview === '1'} />;
}
