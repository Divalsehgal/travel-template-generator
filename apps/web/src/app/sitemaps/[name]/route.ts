import { SECTIONS, sectionXml } from '@/seo';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(SECTIONS).map((name) => ({ name: `${name}.xml` }));

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const xml = sectionXml(name.replace(/\.xml$/, ''));
  if (!xml) return new Response('Not found', { status: 404 });
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
