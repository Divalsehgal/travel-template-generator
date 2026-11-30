import { createHmac } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSubscription, fromEvent, validSignature } from './razorpay';

const sign = (body: string, secret: string) => createHmac('sha256', secret).update(body).digest('hex');

describe('validSignature', () => {
  const body = '{"event":"subscription.activated"}';
  it('accepts the real signature', () => expect(validSignature(body, sign(body, 's3cret'), 's3cret')).toBe(true));
  it('rejects a wrong secret, a changed body, and a wrong length', () => {
    expect(validSignature(body, sign(body, 'other'), 's3cret')).toBe(false);
    expect(validSignature(body + ' ', sign(body, 's3cret'), 's3cret')).toBe(false);
    expect(validSignature(body, 'abc', 's3cret')).toBe(false);
  });
  it('rejects a missing signature or an unset secret', () => {
    expect(validSignature(body, null, 's3cret')).toBe(false);
    expect(validSignature(body, sign(body, 's3cret'), undefined)).toBe(false);
  });
});

describe('fromEvent', () => {
  const event = (entity: object, name = 'subscription.charged') => ({ event: name, payload: { subscription: { entity } } });

  it('reads the account, status and paid-until date', () => {
    expect(fromEvent(event({ id: 'sub_1', status: 'active', current_end: 1800000000, notes: { uid: 'u1' } }))).toEqual({
      uid: 'u1',
      sub: { status: 'active', currentEnd: 1800000000, razorpayId: 'sub_1' },
    });
  });
  it('leaves the date out when Razorpay sends none', () => {
    expect(fromEvent(event({ id: 'sub_1', status: 'created', current_end: null, notes: { uid: 'u1' } }))?.sub.currentEnd).toBeUndefined();
  });
  it.each([
    ['another kind of event', event({ id: 's', status: 'active', notes: { uid: 'u' } }, 'payment.captured')],
    ['no payload', { event: 'subscription.charged' }],
    ['no id', event({ status: 'active', notes: { uid: 'u' } })],
    ['no account note', event({ id: 's', status: 'active', notes: {} })],
    ['empty notes list', event({ id: 's', status: 'active', notes: [] })],
    ['missing notes', event({ id: 's', status: 'active' })],
    ['unknown status', event({ id: 's', status: 'weird', notes: { uid: 'u' } })],
    ['no event name', { payload: {} }],
  ])('ignores %s', (_n, body) => expect(fromEvent(body)).toBeNull());
});

describe('createSubscription', () => {
  beforeEach(() => {
    vi.stubEnv('RAZORPAY_KEY_ID', 'key');
    vi.stubEnv('RAZORPAY_KEY_SECRET', 'secret');
    vi.stubEnv('RAZORPAY_PLAN_ID', 'plan_1');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('creates the subscription for the account and returns the payment page', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ short_url: 'https://rzp.io/i/abc' }) });
    vi.stubGlobal('fetch', fetchMock);
    await expect(createSubscription('u1')).resolves.toBe('https://rzp.io/i/abc');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.razorpay.com/v1/subscriptions');
    expect((init.headers as Record<string, string>).Authorization).toBe('Basic ' + Buffer.from('key:secret').toString('base64'));
    expect(JSON.parse(init.body as string)).toMatchObject({ plan_id: 'plan_1', notes: { uid: 'u1' } });
  });

  it('throws when Razorpay refuses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 400 }));
    await expect(createSubscription('u1')).rejects.toThrow('400');
  });
});
