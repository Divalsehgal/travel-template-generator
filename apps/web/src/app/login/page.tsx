import LoginCard from '@/features/LoginCard';
import { pageMeta, toMetadata } from '@/seo';

export const metadata = toMetadata(pageMeta({ path: '/login', title: 'Sign in', description: 'Sign in to Parao to make and send trip quotes.' }));

export default function Page() {
  return <LoginCard />;
}
