# Parao

Trip quotes for tour operators: packages, a printable quote with GST and advance, a customer link with accept, and quote history.

Next.js 16 (App Router), Firebase Auth and Firestore, Cloudinary for photos. See `DESIGN.md` for the brand and design system, and `/styleguide` when running.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run check    # every gate: types, lint, tests, contrast, styles
```

## Environment

The existing `.env` keeps its `VITE_FIREBASE_*` and `VITE_CLOUDINARY_*` names: `next.config.ts` mirrors them to the `NEXT_PUBLIC_` names Next needs, so nothing has to be renamed.
Optional: `NEXT_PUBLIC_SITE_URL` (used for the sitemap, robots and social tags).

## Routes

| Path                                |                                    |
| ----------------------------------- | ---------------------------------- |
| `/`, `/pricing`                     | Marketing, static, indexed         |
| `/login`                            | Google sign-in                     |
| `/packages`, `/quotes`, `/settings` | Signed-in app, not indexed         |
| `/q/[id]`                           | Customer quote link, not indexed   |
| `/styleguide`                       | Tokens and components, not indexed |

## Deploy

Needs a host that runs Next (Vercel is the simplest). `firebase.json` only deploys the Firestore rules; it has no hosting block, because Firebase Hosting serves static files and cannot run this app.
Firestore rules live in `firestore.rules`: `firebase deploy --only firestore:rules`.

## Quality gates

`npm run check` runs type-check, lint, tests, the colour-contrast check and Stylelint. CI also runs `format:check`, the production build and SonarCloud.

- **Coverage is 100%** (statements, branches, functions, lines) in every workspace, enforced by `vitest.shared.ts`. A new untested line fails `npm run test:coverage`. Only type declarations, barrel files and CLI scripts are outside it.
- **Accessibility:** every component and screen is tested with `vitest-axe`, and `check:contrast` fails if any text and background token pair drops under WCAG AA.
- **Hooks:** a commit runs lint-staged, the type-check and the tests, and its message must follow Conventional Commits.

### End-to-end tests

`npm run e2e` builds the app into `.next/e2e`, starts the Firebase Auth and Firestore emulators, and runs the Playwright tests in `e2e/` in Chrome. They sign in through the real Google button (the emulator stands in for Google), set up an agency, add and edit a package, send a quote, accept it from the customer's link, change statuses, switch theme, delete and sign out, plus the public pages and the phone menu. Nothing touches the real Firebase project.

It needs the Firebase CLI (`npm i -g firebase-tools`), Google Chrome and Java 21 for the Firestore emulator. With Homebrew's `openjdk@21`, which is keg-only, put it on the path for the run:

```bash
PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH" npm run e2e
```

### SonarCloud

CI analysis is configured in `sonar-project.properties`.

1. Import the repo in SonarCloud, then **turn Automatic Analysis off** (otherwise the CI scan exits with code 3).
2. Check `sonar.organization` and `sonar.projectKey` match your SonarCloud project.
3. Add a `SONAR_TOKEN` secret to the GitHub repo.
4. In SonarCloud, set the quality gate to fail on: coverage on new code below 90%, duplicated lines on new code above 3%, any rating below A, and unreviewed security hotspots.
   The CI step runs with `qualitygate.wait=true`, so a failing gate fails the build.

## Write with AI

The long text fields (a day's details, Included, Not included, Terms) have a "Write with AI" button that turns a few words into guest-ready text through Cloudflare Workers AI (`@cf/meta/llama-3.1-8b-instruct-fp8-fast`). It only rewrites what the agent typed and is told never to add facts.

1. In Cloudflare, copy the account id into `CLOUDFLARE_ACCOUNT_ID`.
2. Create an API token with only **Workers AI: Read** and **Workers AI: Edit**, and put it in `CLOUDFLARE_AI_TOKEN`.
3. Deploy `firestore.rules`: it adds `usage/{uid}`, the daily count, which only the server writes.

Free accounts get 10 rewrites a day and Pro 100, counted per day in India time. A rewrite costs about 8–10 Neurons, so Cloudflare's free 10,000 a day covers about 1,000. Without both variables the button does not appear, so local runs and the e2e tests need nothing.

## Billing

Free is 5 quotes a month; Pro is ₹799 a month through Razorpay Subscriptions.

1. In Razorpay (test mode first), create a monthly plan for ₹799 and copy its id into `RAZORPAY_PLAN_ID`; set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Add a webhook to `https://<your-domain>/api/billing/webhook/` (keep the trailing slash) with the `subscription.*` events, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Put a Firebase service account (Project settings, Service accounts) in `FIREBASE_SERVICE_ACCOUNT`.
4. Deploy `firestore.rules`: it adds `subscriptions/{uid}`, readable by its owner and writable only by the server.

Billing needs a Node host (Vercel or similar); the `/api/billing/*` routes do not work on static hosting.
The free limit is enforced in the browser; the plan itself is only ever written by the webhook.
