# Write with AI, and recent values

## Why

Agents abandon long text fields. A day's description, the "Included" list and the terms are where a package or quote stalls.
Two helps, one paid for and one free:

1. **Write with AI**: the agent types a few words, AI returns guest-ready text.
2. **Recent values**: without AI, a field offers what this agent typed there before, like recent searches.

## Goals

- An agent types `day 2 rohtang pass snow point lunch dhaba back by 5` and gets a short paragraph a guest would enjoy reading, built only from those facts.
- The result fills about three quarters of the field's target size, so the field feels complete without overflowing it or the printed quote.
- AI costs stay inside a known per-user daily limit, enforced on the server.
- Repeated entries (a location, a terms line) are one tap, on any device the agent signs in on.

## Non-goals

- AI on short fields (name, phone, prices, dates, day title). Recent values cover those.
- Chat, multiple drafts to pick from, tone settings, or other languages. One button, one result.
- Cloudflare AI Gateway, a separate Worker, or streaming. They can be added later without changing the route's callers.

## Anti-goals (a failure even if it works)

- **Invented facts.** A hotel, time, price, altitude or meal the agent did not write turns a quote into a promise they cannot keep.
- **Lost text.** AI replaces what the agent wrote with no way back.
- **A surprise bill.** Usage the limit does not cover.

## Approaches considered

|                                                                                 | Trade-off                                                                                                                                                      | Picked                |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| **A. Route in the Next app calls Workers AI REST**                              | One codebase and one deploy; reuses `verifyToken`, `isPro` and Firestore admin. Needs a Cloudflare account id and API token on the server.                     | **Yes** (by the user) |
| B. Separate Cloudflare Worker with the AI binding and Cloudflare's rate limiter | Second project to deploy, must verify Firebase tokens itself, and the rate limiter counts per minute, not per day, so a daily count is still needed elsewhere. | No                    |
| C. A plus AI Gateway                                                            | Caching, logs and an account-wide cap, but the per-user limit is still A's job. One URL change later.                                                          | Later                 |

## Design

### Which fields

| Field                  | Where                          | Kind      | Target size | AI  | Recents               |
| ---------------------- | ------------------------------ | --------- | ----------- | --- | --------------------- |
| Day _n_ details        | Package editor                 | paragraph | 400 chars   | yes | no (each day differs) |
| Included, one per line | Package editor                 | list      | 8 lines     | yes | lines                 |
| Not included           | Quote builder, Agency settings | list      | 8 lines     | yes | lines                 |
| Terms                  | Quote builder, Agency settings | list      | 8 lines     | yes | lines                 |
| Location               | Package editor                 | single    |             | no  | values                |
| Duration               | Package editor                 | single    |             | no  | values                |

"About three quarters": a paragraph aims for about 300 of 400 characters; a list aims for about 6 of 8 lines. Neither is cut short to hit the number: if the input holds only two facts, the output stays short rather than padding.

### The route: `POST /api/ai/write`

- Request: `Authorization: Bearer <Firebase ID token>`, body `{ kind: 'paragraph' | 'list', field: string, text: string, context?: { trip?: string, location?: string } }`.
- Validates: signed in (`verifyToken`), `kind` is one of the two, `text` is 3 to 500 characters, `field` is one of the known fields. Anything else is a 400; no AI call.
- Limit, checked and counted in one Firestore transaction on `usage/{uid}`: `{ day: 'YYYY-MM-DD' (Asia/Kolkata), count: number }`. A new day resets the count. Free: 10 a day; Pro (`isPro`): 100 a day. Over the limit: 429 `{ error, left: 0 }`, no AI call. The count is spent before the call; a failed AI call gives it back.
- Calls `https://api.cloudflare.com/client/v4/accounts/{CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/meta/llama-3.1-8b-instruct-fp8-fast` with `CLOUDFLARE_AI_TOKEN`, `max_tokens` 300, a 10 s timeout.
- Response: `{ text, left }`. On an AI failure: 502 `{ error: 'Could not write that just now', left }`.
- `usage/{uid}` gets the same rule as `subscriptions`: the owner can read, nobody can write from the browser.

### The prompt

The system prompt says, in short: you write copy for an Indian tour operator's quote, read by their customer; use only the facts in the input; do not add places, hotels, times, prices, distances, meals or activities that are not there; fix spelling and expand abbreviations; plain warm English, no hype words, no exclamation marks, no emoji. The paragraph kind is 2 to 4 sentences, about 300 characters, second person ("you"). The list kind is one item per line, no bullets or numbering, at most 8 lines, and it may only reword and split what was given. The trip name and location, when known, are context only, not facts to add.

The output is trimmed, bullets and numbering are stripped from lists, and anything over the field's target size is cut at the last whole sentence or line.

### Cost

About 350 input and 200 output tokens per rewrite on Llama 3.1 8B fast is about 8.4 neurons. The free 10,000 neurons a day covers about 1,000 rewrites; after that about ₹0.01 each. 100 free users at their full limit is the whole free allowance.

### In the field

```
Day 2 details                                   [✦ Write with AI]
┌──────────────────────────────────────────────────────────────┐
│ rohtang pass snow point lunch dhaba back by 5                │
└──────────────────────────────────────────────────────────────┘
                                                   7 left today
```

- The button sits on the field's label row, ghost style, disabled under 3 characters and while writing (`loading`).
- The result replaces the field's text, and an "Undo" action in the toast ("Written with AI. Undo") puts the agent's words back. The field stays editable.
- "7 left today" shows after the first use in a session (the route returns `left`). At 0 the button is disabled with "No rewrites left today", and Free users see "Go Pro for 100 a day" linking to billing.
- Errors are a toast; the agent's text is never touched on failure.
- One shared `AiWriteButton` in `apps/web/src/components`, given the field's kind, name, current text and a setter, so the five fields do not each wire the call.

### Recent values

- Stored at `users/{uid}/agency/recents`: `{ location: string[], duration: string[], inclusions: string[], exclusions: string[], terms: string[] }`, newest first, distinct (case-insensitive), at most 8 per field. Covered by the existing `users/{uid}` rule.
- Recorded on save, not on typing: saving a package records its location, duration and included lines; saving a quote or agency settings records their exclusion and terms lines. AI text counts once saved.
- Shown as chips under the field. A single-value field's chip fills the field. A list field's chip appends its line, and chips for lines already in the field are hidden. Nothing shows when there are no recents.
- One hook, `useRecents`, read once per screen; one `RecentChips` component.

### Configuration

New server-only variables: `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_AI_TOKEN` (a token with Workers AI read and edit only). README gets a "Write with AI" section. With either missing, the route returns 503 and the button hides, so local runs and the e2e build need nothing.

### Tests

- Route: unauthenticated, bad body, over the limit, day rollover, Pro limit, AI failure refunds the count, output cleanup, missing config (Workers AI mocked with `fetch`).
- Prompt cleanup and trimming as pure functions in `packages/quote` or a small server module, unit tested.
- Button and chips: role-based tests and axe, undo, disabled states.
- e2e: recent values only (fill a package, save, start another, tap the chip). The AI route is not called in e2e; the button stays hidden because no Cloudflare variables are set.

## Left to the builder

- The exact prompt wording, within the rules above, and the trimming helper's home.
- Chip styling within the design system's tokens.
