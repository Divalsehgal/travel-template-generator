import QuoteBuilder from '@/features/QuoteBuilder';

export const metadata = { title: 'New quote' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuoteBuilder id={id} />;
}
