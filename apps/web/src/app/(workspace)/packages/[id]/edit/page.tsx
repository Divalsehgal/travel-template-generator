import PackageEditor from '@/features/PackageEditor';

export const metadata = { title: 'Edit package' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PackageEditor id={id} />;
}
