// Server only. Cloudflare Workers AI over its REST API; the account id and token never reach the browser.
const MODEL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast';

/** Write with AI is on only when both Cloudflare settings are present, so local runs and e2e need nothing. */
export const aiConfigured = (): boolean => Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_AI_TOKEN);

export async function runWorkersAi(prompt: { system: string; user: string }): Promise<string> {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_AI_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [
        { role: 'system', content: prompt.system },
        { role: 'user', content: prompt.user },
      ],
      max_tokens: 300,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Workers AI answered ${res.status}`);
  const text = ((await res.json()) as { result?: { response?: string } }).result?.response;
  if (typeof text !== 'string') throw new Error('Workers AI sent no text');
  return text;
}
