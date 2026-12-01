import { palette } from '@parao/tokens';
import { ImageResponse } from 'next/og';
import { OG_IMAGE } from '@/seo';

// A fixed address with a file extension: social sites follow it directly, and it does not get a trailing-slash redirect
export const dynamic = 'force-static';

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: palette.ink[900],
        color: palette.ink[0],
        padding: 80,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="72" height="72" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="8" fill={palette.ink[0]} fillOpacity="0.1" />
          <path d="M10 23.5C10 17 22 17.5 22 11" fill="none" stroke={palette.ink[0]} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="10" cy="23.5" r="2.4" fill={palette.ink[0]} />
          <circle cx="22" cy="10.5" r="3.4" fill={palette.saffron[500]} />
        </svg>
        <div style={{ fontSize: 56, fontWeight: 700 }}>Parao</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>Trip quotes, ready to send.</div>
        <div style={{ fontSize: 32, color: palette.ink[300] }}>Itinerary, price with GST, and a link to accept.</div>
      </div>
    </div>,
    { width: OG_IMAGE.width, height: OG_IMAGE.height },
  );
}
