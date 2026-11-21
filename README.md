# Parao

Trip quotes for tour operators: packages, a printable quote with GST and advance, a customer link with accept, and quote history.

Next.js 16 (App Router), Firebase Auth and Firestore, Cloudinary for photos. See `DESIGN.md` for the brand and design system, and `/styleguide` when running.

## Run

```bash
yarn install
yarn dev        # http://localhost:3000
yarn build
yarn lint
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

Needs a host that runs Next (Vercel is the simplest). Firebase Hosting as configured serves static files only, so it cannot run this.
Firestore rules live in `firestore.rules`: `firebase deploy --only firestore:rules`.
