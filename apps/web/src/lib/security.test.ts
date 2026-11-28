import { describe, expect, it } from 'vitest';
import { CSP, securityHeaders } from './security';

const header = (name: string) => securityHeaders.find((h) => h.key === name)?.value;

describe('security headers', () => {
  it('stops the page being framed, sniffed or leaking its address', () => {
    expect(header('X-Frame-Options')).toBe('DENY');
    expect(header('X-Content-Type-Options')).toBe('nosniff');
    expect(header('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
    expect(header('Strict-Transport-Security')).toContain('max-age=63072000');
  });

  it('switches off browser features the app never uses', () => {
    expect(header('Permissions-Policy')).toBe('camera=(), microphone=(), geolocation=(), payment=()');
  });

  it('sends the content policy as report-only, so it can be checked before it is enforced', () => {
    expect(header('Content-Security-Policy-Report-Only')).toBe(CSP);
    expect(header('Content-Security-Policy')).toBeUndefined();
  });
});

describe('content security policy', () => {
  const directive = (name: string) => CSP.split('; ').find((d) => d.startsWith(`${name} `)) ?? '';

  it('allows what the app needs: Firestore and sign-in, Cloudinary uploads and photos', () => {
    expect(directive('connect-src')).toContain('https://*.googleapis.com');
    expect(directive('connect-src')).toContain('https://api.cloudinary.com');
    expect(directive('script-src')).toContain('https://apis.google.com');
    expect(directive('frame-src')).toContain('https://*.firebaseapp.com');
    expect(directive('img-src')).toContain('https:');
  });

  it('forbids framing, plugins and rewriting the page’s base address', () => {
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'");
    expect(directive('object-src')).toBe("object-src 'none'");
    expect(directive('base-uri')).toBe("base-uri 'self'");
    expect(directive('default-src')).toBe("default-src 'self'");
  });
});
