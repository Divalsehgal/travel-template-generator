# Write with AI and recent values: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A "Write with AI" button on the long text fields, limited per user per day, and tap-to-fill recent values on repeated fields.

**Architecture:** Pure rules (fields, sizes, limits, cleanup, recents) live in `packages/quote/src/ai`. A Next route `/api/ai/write` verifies the Firebase token, spends a credit in a Firestore transaction on `usage/{uid}`, and calls Workers AI over REST. The client uses one `AiWriteButton` and one `RecentChips`, both in `apps/web/src/components`.

**Tech Stack:** Next 16 route handlers, firebase-admin Firestore transactions, Cloudflare Workers AI REST (`@cf/meta/llama-3.1-8b-instruct-fp8-fast`), React 19, Tailwind token classes, Vitest with 100% coverage, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-ai-writing-design.md`

## Global Constraints

- No new dependencies. `fetch` for Workers AI, `firebase-admin` (installed) for the counter.
- Free 10 rewrites a day, Pro (`isPro`) 100. Day is `YYYY-MM-DD` in `Asia/Kolkata`.
- Input 3 to 500 characters. `max_tokens` 300. Timeout 10 s.
- Paragraph target 400 characters (aim about 300); list target 8 lines (aim about 6).
- Recents: at most 8 per field, newest first, distinct ignoring case.
- Env: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN`, server only. Either missing: the feature is off, the button does not render.
- Copy: "Write with AI", "Writing…", "{n} left today", "No rewrites left today", "Go Pro for 100 a day", "Written with AI", "Undo", "Could not write that just now". No exclamation marks.
- Coverage stays 100%. Tests query by role and name and keep an axe check per component (DESIGN.md, Engineering practices).
- Commit only when the user says so. Never `--no-verify`.

## Review Focus

1. Two clicks in quick succession at 9 of 10 used: only one may be charged and answered. The transaction must read and write in one go (Task 2 test "never goes over the limit when two requests race").
2. The model adds a fact anyway or returns bullets, numbering, quotes or a preamble ("Here is…"): cleanup strips the wrapper and list markers (Task 1 tests).
3. The model returns nothing or only whitespace: treat as a failure, refund, keep the agent's text (Task 2 test "refunds an empty answer").
4. The agent edits the field while the request is in flight: the result must not overwrite newer typing. Apply only if the field still holds the text that was sent (Task 3 test "drops a result when the field changed meanwhile").
5. Midnight in India while the count is 10: the next request is allowed with count 1 (Task 2 test "starts a new day").

---

### Task 1: The rules, as pure functions

**Files:**

- Create: `packages/quote/src/ai/ai.ts`, `packages/quote/src/ai/ai.test.ts`
- Modify: `packages/quote/src/index.ts` (add `export * from './ai/ai';`)

**Interfaces:**

- Produces:
  - `type AiKind = 'paragraph' | 'list'`
  - `type AiField = 'dayDetails' | 'inclusions' | 'exclusions' | 'terms'`
  - `const AI_FIELDS: Record<AiField, { kind: AiKind; max: number }>`: `dayDetails` paragraph 400, the other three list 8.
  - `const AI_LIMITS = { free: 10, pro: 100 }`, `const AI_INPUT = { min: 3, max: 500 }`
  - `aiDay(now: Date): string`: `YYYY-MM-DD` in Asia/Kolkata (`Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })`).
  - `aiPrompt(field: AiField, text: string, context?: { trip?: string; location?: string }): { system: string; user: string }`
  - `cleanAiText(field: AiField, raw: string): string`
  - `type RecentField = 'location' | 'duration' | 'inclusions' | 'exclusions' | 'terms'`
  - `type Recents = Partial<Record<RecentField, string[]>>`
  - `pushRecents(list: string[] | undefined, values: string[]): string[]`
  - `lines(text: string): string[]`: trimmed, non-empty lines.

- [ ] **Step 1: Write the failing tests** in `ai.test.ts`:

```ts
it('dates the day in India, so the count resets at Indian midnight', () => {
  expect(aiDay(new Date('2026-12-01T18:29:00Z'))).toBe('2026-12-01');
  expect(aiDay(new Date('2026-12-01T18:31:00Z'))).toBe('2026-12-02');
});
it('tells the model to use only the given facts, at the field’s size', () => {
  const { system, user } = aiPrompt('dayDetails', 'rohtang snow point', { trip: 'Manali', location: 'Himachal' });
  expect(system).toMatch(/only the facts/i);
  expect(system).toMatch(/about 300 characters/);
  expect(user).toContain('rohtang snow point');
  expect(user).toContain('Manali');
  expect(aiPrompt('terms', 'x').system).toMatch(/one item per line/i);
  expect(aiPrompt('terms', 'x').system).toMatch(/at most 8/);
});
it('strips a preamble, quotes and list markers', () => {
  expect(cleanAiText('dayDetails', 'Here is your paragraph:\n"You drive up to Rohtang."')).toBe('You drive up to Rohtang.');
  expect(cleanAiText('terms', '- 50% advance\n2. Balance on arrival\n• No refunds\n\n')).toBe('50% advance\nBalance on arrival\nNo refunds');
});
it('cuts an overlong answer at the last whole sentence or line', () => {
  const long = 'One sentence here. '.repeat(30).trim();
  const out = cleanAiText('dayDetails', long);
  expect(out.length).toBeLessThanOrEqual(400);
  expect(out.endsWith('.')).toBe(true);
  expect(cleanAiText('terms', Array.from({ length: 12 }, (_, i) => `Line ${i}`).join('\n')).split('\n')).toHaveLength(8);
});
it('returns empty for a blank answer', () => expect(cleanAiText('terms', '  \n ')).toBe(''));
it('keeps recents newest first, distinct ignoring case, at most 8', () => {
  expect(pushRecents(['Leh', 'Manali'], ['manali'])).toEqual(['manali', 'Leh']);
  expect(pushRecents(undefined, ['  ', 'Kaza'])).toEqual(['Kaza']);
  expect(
    pushRecents(
      Array.from({ length: 8 }, (_, i) => `v${i}`),
      ['new'],
    ),
  ).toEqual(['new', 'v0', 'v1', 'v2', 'v3', 'v4', 'v5', 'v6']);
});
```

- [ ] **Step 2: Run** `npm test -w @parao/quote -- ai`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement** the interfaces above. The system prompt carries the spec's rules verbatim in substance: Indian tour operator writing for their customer; only the facts in the input; never add places, hotels, times, prices, distances, meals or activities; fix spelling and expand abbreviations; plain warm English; no hype words, exclamation marks or emoji; paragraph = 2 to 4 sentences, about 300 characters, second person; list = one item per line, no bullets or numbering, at most 8 lines, only reword and split what was given. Trip and location go in the user message as "Context, not facts to add". Answer with the text only.
- [ ] **Step 4: Run** `npm run test:coverage -w @parao/quote`. Expected: PASS, 100%.
- [ ] **Step 5: Commit** (with the user's go-ahead): `feat(quote): rules for AI writing and recent values`.

### Task 2: The route, the counter and the rules file

**Files:**

- Create: `apps/web/src/lib/server/workersAi.ts`, `apps/web/src/lib/server/workersAi.test.ts`, `apps/web/src/app/api/ai/write/route.ts`, `apps/web/src/app/api/ai/ai.test.ts`
- Modify: `apps/web/src/lib/server/admin.ts` (+ its test), `firestore.rules`, `README.md` (new "Write with AI" section: the two env vars, the token's scope "Workers AI: Read and Edit" only, the limits)

**Interfaces:**

- Consumes: Task 1's `AI_FIELDS`, `AI_LIMITS`, `AI_INPUT`, `aiDay`, `aiPrompt`, `cleanAiText`, `AiField`; `isPro`, `Subscription` from `@parao/quote`; `verifyToken` from `admin.ts`.
- Produces:
  - `aiConfigured(): boolean` and `runWorkersAi(prompt: { system: string; user: string }): Promise<string>` in `workersAi.ts`. Throws on a non-2xx, a timeout (`AbortSignal.timeout(10_000)`), or a body without `result.response`.
  - In `admin.ts`: `spendAiCredit(uid: string, day: string): Promise<{ ok: boolean; left: number }>` (one `runTransaction`: reads `usage/{uid}` and `subscriptions/{uid}`, limit from `isPro`, resets `count` when `day` differs, writes `count + 1` only when under the limit), `refundAiCredit(uid: string, day: string): Promise<number>` (decrements when the stored day matches; returns `left`), `aiCreditsLeft(uid: string, day: string): Promise<number>`.
  - `GET /api/ai/write` → `{ enabled: false }` when not configured (no auth needed), otherwise 401 without a token, else `{ enabled: true, left }`.
  - `POST /api/ai/write` body `{ field: AiField; text: string; context?: { trip?: string; location?: string } }` → 200 `{ text, left }`; 400 bad body; 401 no or bad token; 429 `{ error: 'No rewrites left today', left: 0 }`; 502 `{ error: 'Could not write that just now', left }`; 503 when not configured.

- [ ] **Step 1: Write the failing tests.** `ai.test.ts` mocks `@/lib/server/admin` and `@/lib/server/workersAi` the way `billing.test.ts` does, and covers:
  - `rejects a request with no token` → 401, `spendAiCredit` not called
  - `rejects an unknown field, and text under 3 or over 500 characters` → 400, nothing spent
  - `answers 503 and reports disabled when Cloudflare is not configured` (GET `{ enabled: false }`, POST 503)
  - `returns the cleaned text and what is left` → `runWorkersAi` resolves `'- Snow point\n- Lunch'`, response `{ text: 'Snow point\nLunch', left: 6 }`
  - `answers 429 without calling the model when the day is used up`
  - `refunds when the model fails` and `refunds an empty answer` → 502, `refundAiCredit` called with `('u1', aiDay(now))`
  - `reports what is left on GET`

  `admin.test.ts` adds, against a fake Firestore whose `runTransaction` runs the callback with an in-memory `get`/`set`:
  - `allows 10 a day on free and 100 on Pro`
  - `starts a new day` (stored `{ day: '2026-11-30', count: 10 }`, spend for `'2026-12-01'` → ok, count 1)
  - `never goes over the limit when two requests race` (two spends at count 9 through the same fake, which serialises transactions: exactly one ok)
  - `refunds only the same day, never below zero`

  `workersAi.test.ts` stubs `fetch` and covers the URL, `Authorization: Bearer`, `max_tokens: 300`, the messages array, a non-2xx throwing, and `aiConfigured` with either variable missing.

- [ ] **Step 2: Run** `npm test -w @parao/web -- ai workersAi admin`. Expected: FAIL.
- [ ] **Step 3: Implement** per the Interfaces. The URL is `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct-fp8-fast`, body `{ messages: [{ role: 'system', content }, { role: 'user', content }], max_tokens: 300 }`. The route spends before calling and refunds on any throw or empty `cleanAiText` result.
- [ ] **Step 4: Add** to `firestore.rules`, beside `subscriptions`: `match /usage/{uid} { allow read: if request.auth != null && request.auth.uid == uid; allow write: if false; }`, with a one-line comment like the subscriptions one.
- [ ] **Step 5: Run** `npm run test:coverage -w @parao/web`. Expected: PASS, 100%.
- [ ] **Step 6: Commit** (with go-ahead): `feat: rate-limited AI writing route on Workers AI`.

### Task 3: The button, on the four long fields

**Files:**

- Modify: `packages/ui/src/Toast/index.tsx` (+ test): `toast(message, tone?, action?: { label: string; onClick: () => void })`; the action renders as a button before the dismiss button, and clicking it runs `onClick` and dismisses.
- Create: `apps/web/src/components/AiWriteButton/index.tsx`, `index.test.tsx`; `apps/web/src/hooks/useAiWrite.ts` (+ test)
- Modify: `apps/web/src/features/PackageEditor/DayRow.tsx` (Day details), `PackageEditor/index.tsx` (Included), `QuoteBuilder/QuoteForm.tsx` (Not included, Terms), `AgencySettings/index.tsx` (Not included, Terms); their tests get one case each that the button is there and named.

**Interfaces:**

- Consumes: Task 2's GET and POST; Task 1's `AiField`, `AI_INPUT`.
- Produces:
  - `useAiWrite(): { enabled: boolean; left: number | null; write(field: AiField, text: string, context?: {...}): Promise<string> }`. One GET per page load, shared through a module-level promise; `left` updates from every POST answer; `write` throws an `Error` whose message is the route's `error`.
  - `AiWriteButton({ field, value, onChange, context })`: renders nothing when `!enabled`. A ghost `Button` "Write with AI" with a `Sparkles` icon, `aria-label="Write {field label} with AI"`, `loading` while writing, disabled under 3 characters or at 0 left. Under it, muted text "{n} left today" once `left` is known, or "No rewrites left today", plus for Free a link "Go Pro for 100 a day" to `/billing/`. On success: `onChange(text)` only if `value` is still the text sent, then `toast('Written with AI', 'success', { label: 'Undo', onClick: () => onChange(sent) })`. On failure: `toast(error.message, 'error')`, value untouched.
  - `Field` placement: add `action?: ReactNode` to `Field` in `packages/ui/src/Field`. `Field` today wraps everything in a `<label>`, and a button is itself labelable, so the action must sit outside it: when `action` is given, render a `div` holding a row of the `<label htmlFor={id}>` text and the action, then the control with `id` cloned onto it. Without `action` the markup stays as it is. Tests: `keeps the control named by its label when an action sits beside it` (getByLabelText still finds the textarea; getByRole button found separately), and axe.

- [ ] **Step 1: Write the failing tests** for `AiWriteButton` (with `useAiWrite` mocked): `is hidden when AI is off`; `is disabled under 3 characters`; `replaces the text and offers Undo` (click, `onChange` called with the result, then the toast's "Undo" calls it with the original); `drops a result when the field changed meanwhile`; `keeps the text and shows the error on failure`; `shows what is left, and the Pro link at zero on Free`; axe. For `useAiWrite` (fetch stubbed): one GET for two hooks on the page, `left` updated after `write`, a 429 thrown with its message. For Toast: `runs an action and dismisses`.
- [ ] **Step 2: Run** the web and ui tests for these files. Expected: FAIL.
- [ ] **Step 3: Implement**, then place the button on the six fields named above (four kinds of field), passing the package title and location as `context` where the screen has them.
- [ ] **Step 4: Run** `npm run check` and `npm run test:coverage`. Expected: PASS, 100%.
- [ ] **Step 5: Look at it** on the dev server at `/packages/new/` with Cloudflare variables set, and once without them (button absent).
- [ ] **Step 6: Commit** (with go-ahead): `feat: Write with AI button on the long text fields`.

### Task 4: Recent values

**Files:**

- Create: `apps/web/src/hooks/useRecents.ts` (+ test), `apps/web/src/components/RecentChips/index.tsx` (+ test)
- Modify: `PackageEditor/index.tsx` (Location, Duration, Included), `QuoteBuilder/QuoteForm.tsx` and `QuoteBuilder/index.tsx` (Not included, Terms), `AgencySettings/index.tsx` (Not included, Terms); their save paths call `record`.
- Modify: `e2e/agent.spec.ts`

**Interfaces:**

- Consumes: Task 1's `Recents`, `RecentField`, `pushRecents`, `lines`.
- Produces:
  - `useRecents(): { recents: Recents; record(values: Partial<Record<RecentField, string[]>>): Promise<void> }`. Reads `users/{uid}/agency/recents` once; `record` merges with `pushRecents` and writes with `setDoc(..., { merge: true })`. A failed write is swallowed (recents never block a save) and leaves state as it was.
  - `RecentChips({ label, values, current, mode: 'value' | 'line', onPick })`: a `role="group"` with `aria-label="Recent {label}"` of small secondary buttons. `mode: 'value'` hides the chip equal to `current`; `mode: 'line'` hides chips already among `lines(current)` and `onPick` appends the line on a new line. Renders nothing when no chip is left.

- [ ] **Step 1: Write the failing tests:** `useRecents` (`records newest first and merges`, `a failed write does not throw`); `RecentChips` (`fills a single value`, `appends a line and hides lines already there`, `renders nothing when empty`, axe); each screen test gets `saving records the recents` with the hook mocked.
- [ ] **Step 2: Run** them. Expected: FAIL.
- [ ] **Step 3: Implement** and place chips under Location, Duration, Included, Not included and Terms. Record on save: package → `{ location: [location], duration: [duration], inclusions: lines(inclusions) }`; quote and agency → `{ exclusions: lines(...), terms: lines(...) }`.
- [ ] **Step 4: Add the e2e test** `offers the last location when adding the next package` after the package is saved in `agent.spec.ts`: open "New package", click the button named `Kaza, Himachal` in group `Recent location`, expect the Location field to have that value, leave without saving.
- [ ] **Step 5: Run** `npm run check`, `npm run test:coverage`, `npm run format:check`, `npm run lint:styles`, and `PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH" npm run e2e`. Expected: all pass, e2e 17 passed.
- [ ] **Step 6: Commit** (with go-ahead): `feat: recent values on repeated fields`.
