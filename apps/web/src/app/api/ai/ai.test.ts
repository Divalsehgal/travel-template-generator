import { aiDay } from '@parao/quote';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, POST } from './write/route';

const verifyToken = vi.fn();
const spendAiCredit = vi.fn();
const refundAiCredit = vi.fn();
const aiCreditsLeft = vi.fn();
const runWorkersAi = vi.fn();
const aiConfigured = vi.fn();

vi.mock('@/lib/server/admin', () => ({
  verifyToken: (t: string) => verifyToken(t),
  spendAiCredit: (...a: unknown[]) => spendAiCredit(...a),
  refundAiCredit: (...a: unknown[]) => refundAiCredit(...a),
  aiCreditsLeft: (...a: unknown[]) => aiCreditsLeft(...a),
}));
vi.mock('@/lib/server/workersAi', () => ({ aiConfigured: () => aiConfigured(), runWorkersAi: (p: unknown) => runWorkersAi(p) }));

const AUTH = { authorization: 'Bearer tok' };
const post = (body: unknown, headers: Record<string, string> = AUTH) =>
  POST(new Request('http://x/api/ai/write', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) }));
const get = (headers: Record<string, string> = AUTH) => GET(new Request('http://x/api/ai/write', { headers }));
const today = () => aiDay(new Date());

beforeEach(() => {
  vi.resetAllMocks();
  aiConfigured.mockReturnValue(true);
  verifyToken.mockResolvedValue('u1');
  spendAiCredit.mockResolvedValue({ ok: true, left: 6 });
  refundAiCredit.mockResolvedValue(7);
});

describe('GET /api/ai/write', () => {
  it('reports the feature off without asking who you are when Cloudflare is not configured', async () => {
    aiConfigured.mockReturnValue(false);
    expect(await (await get({})).json()).toEqual({ enabled: false });
    expect(verifyToken).not.toHaveBeenCalled();
  });

  it('reports what is left today for the signed-in user', async () => {
    aiCreditsLeft.mockResolvedValue({ left: 4, limit: 10 });
    expect(await (await get()).json()).toEqual({ enabled: true, left: 4, limit: 10 });
    expect(aiCreditsLeft).toHaveBeenCalledWith('u1', today());
  });

  it('answers 401 without a token or with a bad one', async () => {
    expect((await get({})).status).toBe(401);
    verifyToken.mockRejectedValue(new Error('expired'));
    expect((await get()).status).toBe(401);
  });
});

describe('POST /api/ai/write', () => {
  it('answers 503 when Cloudflare is not configured', async () => {
    aiConfigured.mockReturnValue(false);
    expect((await post({ field: 'terms', text: 'advance 30' })).status).toBe(503);
  });

  it('rejects a request with no token', async () => {
    expect((await post({ field: 'terms', text: 'advance 30' }, {})).status).toBe(401);
    expect(spendAiCredit).not.toHaveBeenCalled();
  });

  it('rejects an unknown field, bad JSON, and text under 3 or over 500 characters', async () => {
    for (const body of [
      { field: 'name', text: 'Priya' },
      { field: 'terms', text: 'ab' },
      { field: 'terms', text: 'x'.repeat(501) },
      { field: 'terms' },
      'not json',
    ]) {
      expect((await post(body)).status).toBe(400);
    }
    expect(spendAiCredit).not.toHaveBeenCalled();
  });

  it('returns the cleaned text and what is left', async () => {
    runWorkersAi.mockResolvedValue('- Snow point\n- Lunch');
    const res = await post({ field: 'terms', text: 'snow point lunch', context: { trip: 'Manali' } });
    expect(await res.json()).toEqual({ text: 'Snow point\nLunch', left: 6 });
    expect(spendAiCredit).toHaveBeenCalledWith('u1', today());
    expect((runWorkersAi.mock.calls[0]![0] as { user: string }).user).toContain('Manali');
  });

  it('answers 429 without calling the model when the day is used up', async () => {
    spendAiCredit.mockResolvedValue({ ok: false, left: 0 });
    const res = await post({ field: 'terms', text: 'advance 30' });
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: 'No rewrites left today', left: 0 });
    expect(runWorkersAi).not.toHaveBeenCalled();
  });

  it('refunds when the model fails', async () => {
    runWorkersAi.mockRejectedValue(new Error('timeout'));
    const res = await post({ field: 'dayDetails', text: 'rohtang snow' });
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: 'Could not write that just now', left: 7 });
    expect(refundAiCredit).toHaveBeenCalledWith('u1', today());
  });

  it('refunds an answer that adds a number the agent never wrote', async () => {
    runWorkersAi.mockResolvedValue('You leave at 7 am for Rohtang.');
    const res = await post({ field: 'dayDetails', text: 'rohtang snow point' });
    expect(res.status).toBe(502);
    expect(refundAiCredit).toHaveBeenCalledOnce();
  });

  it('refunds an empty answer', async () => {
    runWorkersAi.mockResolvedValue('  \n ');
    expect((await post({ field: 'dayDetails', text: 'rohtang snow' })).status).toBe(502);
    expect(refundAiCredit).toHaveBeenCalledOnce();
  });
});
