import type { NextConfig } from 'next';

// The existing .env uses Vite's VITE_ prefix. Next only exposes NEXT_PUBLIC_ variables to the browser,
// so mirror one to the other here and leave .env untouched. Rename the keys in .env whenever convenient.
const env = Object.fromEntries(
  Object.entries(process.env)
    .filter(([k]) => k.startsWith('VITE_'))
    .map(([k, v]) => ['NEXT_PUBLIC_' + k.slice('VITE_'.length), v ?? '']),
);

const config: NextConfig = {
  env,
  reactStrictMode: true,
  turbopack: { root: process.cwd() },
  sassOptions: { quietDeps: true },
};

export default config;
