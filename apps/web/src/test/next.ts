import { vi } from 'vitest';

/** Stand-in for next/navigation: components call push/replace, tests read what was called. */
export const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() };
export const pathname = { current: '/' };

export const nextNavigationMock = () => ({
  useRouter: () => router,
  usePathname: () => pathname.current,
  useParams: () => ({}),
});
