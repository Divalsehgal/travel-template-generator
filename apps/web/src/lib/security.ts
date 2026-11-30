// What the app talks to. Anything not listed here is blocked by the policy below.
const GOOGLE_AUTH = 'https://apis.google.com https://accounts.google.com';
const FIREBASE = 'https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com';
const CLOUDINARY = 'https://api.cloudinary.com';
const PLAUSIBLE = 'https://plausible.io';

/**
 * The content security policy. It is sent as report-only first: the browser logs anything it would block without
 * blocking it, so Google sign-in can be checked on the real domain before this is switched to enforcing.
 */
export const CSP = [
  "default-src 'self'",
  // Next injects small inline scripts and styles, so a nonce-free policy has to allow them
  `script-src 'self' 'unsafe-inline' ${GOOGLE_AUTH} ${PLAUSIBLE}`,
  "style-src 'self' 'unsafe-inline'",
  // Photos come from Cloudinary and, in the demo data, a photo service; data: and blob: cover the crop preview
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${FIREBASE} ${CLOUDINARY} ${PLAUSIBLE}`,
  `frame-src https://*.firebaseapp.com ${GOOGLE_AUTH}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Nobody should be able to put a quote page in a frame and trick a customer into pressing Accept
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Content-Security-Policy-Report-Only', value: CSP },
];
