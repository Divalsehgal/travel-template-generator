import { robotsTxt } from '@/seo';

export const dynamic = 'force-static';

export const GET = () => new Response(robotsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
