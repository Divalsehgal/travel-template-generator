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

### SonarCloud

CI analysis is configured in `sonar-project.properties`.

1. Import the repo in SonarCloud, then **turn Automatic Analysis off** (otherwise the CI scan exits with code 3).
2. Check `sonar.organization` and `sonar.projectKey` match your SonarCloud project.
3. Add a `SONAR_TOKEN` secret to the GitHub repo.
4. In SonarCloud, set the quality gate to fail on: coverage on new code below 90%, duplicated lines on new code above 3%, any rating below A, and unreviewed security hotspots.
   The CI step runs with `qualitygate.wait=true`, so a failing gate fails the build.

## Billing

Free is 5 quotes a month; Pro is ₹799 a month through Razorpay Subscriptions.

1. In Razorpay (test mode first), create a monthly plan for ₹799 and copy its id into `RAZORPAY_PLAN_ID`; set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Add a webhook to `https://<your-domain>/api/billing/webhook/` (keep the trailing slash) with the `subscription.*` events, and put its secret in `RAZORPAY_WEBHOOK_SECRET`.
3. Put a Firebase service account (Project settings, Service accounts) in `FIREBASE_SERVICE_ACCOUNT`.
4. Deploy `firestore.rules`: it adds `subscriptions/{uid}`, readable by its owner and writable only by the server.

Billing needs a Node host (Vercel or similar); the `/api/billing/*` routes do not work on static hosting.
The free limit is enforced in the browser; the plan itself is only ever written by the webhook.
