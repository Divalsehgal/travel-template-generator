import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as subscribe } from './subscribe/route';
import { POST as webhook } from './webhook/route';

const verifyToken = vi.fn();
const saveSubscription = vi.fn();
const createSubscription = vi.fn();
const validSignature = vi.fn();
const fromEvent = vi.fn();

vi.mock('@/lib/server/admin', () => ({ verifyToken: (t: string) => verifyToken(t), saveSubscription: (...a: unknown[]) => saveSubscription(...a) }));
vi.mock('@/lib/server/razorpay', () => ({
  createSubscription: (u: string) => createSubscription(u),
  validSignature: (...a: unknown[]) => validSignature(...a),
  fromEvent: (b: unknown) => fromEvent(b),
}));

beforeEach(() => vi.resetAllMocks());

const post = (headers: Record<string, string> = {}, body = '{}') => new Request('http://x/api', { method: 'POST', headers, body });

describe('POST /api/billing/subscribe', () => {
  it('rejects a request with no token', async () => {
    expect((await subscribe(post())).status).toBe(401);
    expect(createSubscription).not.toHaveBeenCalled();
  });

  it('returns the payment page for the signed-in user', async () => {
    verifyToken.mockResolvedValue('u1');
    createSubscription.mockResolvedValue('https://rzp.io/i/abc');
    const res = await subscribe(post({ authorization: 'Bearer tok' }));
    expect(verifyToken).toHaveBeenCalledWith('tok');
    expect(createSubscription).toHaveBeenCalledWith('u1');
    expect(await res.json()).toEqual({ url: 'https://rzp.io/i/abc' });
  });

  it('answers 502 when the token is bad or Razorpay fails', async () => {
    verifyToken.mockRejectedValue(new Error('bad token'));
    expect((await subscribe(post({ authorization: 'Bearer nope' }))).status).toBe(502);
  });
});

describe('POST /api/billing/webhook', () => {
  it('rejects an unsigned or forged call without touching the database', async () => {
    validSignature.mockReturnValue(false);
    expect((await webhook(post({ 'x-razorpay-signature': 'x' }))).status).toBe(401);
    expect(saveSubscription).not.toHaveBeenCalled();
  });

  it('saves the plan for a valid subscription event', async () => {
    validSignature.mockReturnValue(true);
    fromEvent.mockReturnValue({ uid: 'u1', sub: { status: 'active', razorpayId: 'sub_1' } });
    const res = await webhook(post({ 'x-razorpay-signature': 'ok' }, '{"event":"subscription.activated"}'));
    expect(res.status).toBe(200);
    expect(saveSubscription).toHaveBeenCalledWith('u1', { status: 'active', razorpayId: 'sub_1' });
  });

  it('acknowledges events that are not about a subscription, saving nothing', async () => {
    validSignature.mockReturnValue(true);
    fromEvent.mockReturnValue(null);
    expect((await webhook(post({ 'x-razorpay-signature': 'ok' }))).status).toBe(200);
    expect(saveSubscription).not.toHaveBeenCalled();
  });
});
