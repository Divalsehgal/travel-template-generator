import { afterEach, describe, expect, it, vi } from 'vitest';
import { aiConfigured, runWorkersAi } from './workersAi';

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);
const reply = (status: number, body: unknown) => fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  vi.unstubAllEnvs();
  fetchMock.mockReset();
});

const configure = () => {
  vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'acc1');
  vi.stubEnv('CLOUDFLARE_AI_TOKEN', 'tok1');
};

describe('Workers AI', () => {
  it('is off unless both the account and the token are set', () => {
    expect(aiConfigured()).toBe(false);
    vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'acc1');
    expect(aiConfigured()).toBe(false);
    vi.stubEnv('CLOUDFLARE_AI_TOKEN', 'tok1');
    expect(aiConfigured()).toBe(true);
  });

  it('asks the 8B model with the system and user messages, capped at 300 tokens', async () => {
    configure();
    reply(200, { result: { response: 'You drive up.' }, success: true });
    await expect(runWorkersAi({ system: 'rules', user: 'rohtang' })).resolves.toBe('You drive up.');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/acc1/ai/run/@cf/meta/llama-3.1-8b-instruct-fp8-fast');
    expect(init.headers).toEqual({ Authorization: 'Bearer tok1', 'Content-Type': 'application/json' });
    expect(JSON.parse(init.body as string)).toEqual({
      messages: [
        { role: 'system', content: 'rules' },
        { role: 'user', content: 'rohtang' },
      ],
      max_tokens: 300,
    });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('throws on an error status or an answer without text', async () => {
    configure();
    reply(500, { success: false });
    await expect(runWorkersAi({ system: 's', user: 'u' })).rejects.toThrow('Workers AI answered 500');
    reply(200, { result: {} });
    await expect(runWorkersAi({ system: 's', user: 'u' })).rejects.toThrow('Workers AI sent no text');
  });
});
