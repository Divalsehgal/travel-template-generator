import { ImageResponse } from 'next/og';

export const alt = 'Parao: trip quotes, ready to send';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#171b1e',
        color: '#fff',
        padding: 80,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width="72" height="72" viewBox="0 0 32 32">
          <rect width="32" height="32" rx="8" fill="#fff" fillOpacity="0.1" />
          <path d="M10 23.5C10 17 22 17.5 22 11" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="10" cy="23.5" r="2.4" fill="#fff" />
          <circle cx="22" cy="10.5" r="3.4" fill="#f5a300" />
        </svg>
        <div style={{ fontSize: 56, fontWeight: 700 }}>Parao</div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, maxWidth: 900 }}>Trip quotes, ready to send.</div>
        <div style={{ fontSize: 32, color: '#b4babf' }}>Itinerary, price with GST, and a link to accept.</div>
      </div>
    </div>,
    size,
  );
}
