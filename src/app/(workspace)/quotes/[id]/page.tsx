import { QuoteView } from '@/features/Quotes';

export const metadata = { title: 'Quote' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuoteView id={id} />;
}
