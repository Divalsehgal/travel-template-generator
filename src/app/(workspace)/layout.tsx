import { AuthProvider } from '@/contexts/AuthContext';
import AppShell from '@/components/AppShell';

// Everything signed in lives here. Keep it out of search; it is private by design.
export const metadata = { robots: { index: false, follow: false } };

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AppShell>{children}</AppShell>
    </AuthProvider>
  );
}
