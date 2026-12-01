# Parao: brand and design system

**Parao** (पड़ाव) is a halt on a journey, the stops a trek is made of. A quote is a list of stops with a price.
Tagline: _Trip quotes, ready to send._
Domain and trademark availability have not been checked.

## Voice

Plain, specific, no hype. Say what it does for whom. No exclamation marks, no "seamless", no "supercharge".
Amounts are rupees with Indian grouping (₹3,33,900). Buttons say what happens ("Send on WhatsApp", not "Submit").

## Mark

A rounded ink square with a white trail from a start dot to a saffron end dot (`src/components/ui/Logo.tsx`, `src/app/icon.svg`).
Wordmark is Bricolage Grotesque 700.

## Signature

The **tear line** (`Perforation`): a ticket perforation with half-circle notches. It separates the price from the itinerary on the quote, and appears in a few empty states. Use it nowhere else.

## Tokens (`packages/tokens`)

Single source of truth, written in `src/primitives.ts` and `src/semantic.ts` and generated into `tokens.css` and Tailwind's theme. Components use token classes only; lint rejects arbitrary values and unknown classes.

- **Ink**: `--ink-950/900/700/500/300`, blue-black. Text and the primary button.
- **Surfaces**: `--paper`, `--canvas`, `--mist`, `--line`, `--line-strong`.
- **Accent**: `--saffron-500/600/100`. A **fill only**: it fails contrast as text, so it always sits under ink. Used for the main marketing CTA, the mark and the numbered steps.
- **Meaning only**: `--ok-*`, `--bad-*`.
- **Type**: Bricolage Grotesque (headlines), Instrument Sans (text). Tabular figures everywhere so prices align. Both loaded with `next/font`.
- **Space**: 4px grid, `--s-1` to `--s-24`.
- **Radius**: controls 8, cards 12, large surfaces 16.
- **Motion**: one easing curve, 120ms and 200ms. `prefers-reduced-motion` respected.

The agency's own brand colour is separate from Parao's: it colours the **quote document only**, so a quote looks like the agency's, not ours.

## Components (`packages/ui/src`)

- **Actions:** Button (primary, secondary, ghost, accent; a link when given `href`, `external` for other sites, `loading` for a running action). Menu, MenuItem (`tone="danger"`, `checked` for a choice of one) and MenuSeparator, on the browser's popover. RowLink, which makes a whole row or card one link.
- **Forms:** Field (label, hint and an inline error wired with `aria-invalid` and `aria-describedby`), FieldGroup for multi-part controls such as a photo picker, Input, Textarea, Select.
- **Structure:** Card, List and ListItem (`href` makes the row a link) and Thumb, Stack, Row, PageHeader (with an optional description), EmptyState, Stat.
- **Feedback:** Skeleton and SkeletonList (one announcement per list), ToastProvider and useToast (polite live region; errors use `alert` and stay longer), Dialog and ConfirmDialog (the browser's modal `<dialog>`: focus trap, Escape, focus restore), Notice, StatusPill, SkipLink.
- **Brand:** Logo, LogoMark, Perforation.

App-level pieces live in `apps/web/src/components`: `QuoteDocument` (the printable quote), `FittedQuote` (scales it to the screen), `ImageUpload` and `ImageCropper`, `AppShell`, `QuoteStatusMenu`, `marketing/*`.
See them at `/styleguide`.

## Interaction patterns

A screen an agent opens fifty times a day should show the one thing they came to do, and keep everything else one click away. Repetition is the commonest way a list turns into noise: ten rows each saying "Open · Edit · Delete" make thirty buttons and say nothing.

1. **The row is the link.** A row or card that leads somewhere is one link, clickable anywhere on it, not a row with an "Open", "View" or "Edit" button. Use `RowLink` (or `ListItem href`) on the row's name: its overlay stretches over the row, the name stays the link's accessible name, and the row needs `relative`. Any other control inside it gets `relative z-10` so it stays clickable above the overlay.
2. **One visible action per row, at most.** Show the action people take most from that row, named for what it does ("Make a quote", "Nudge"). If there is no such action, show none.
3. **Everything else goes in the "…" menu.** Edit, duplicate, view as customer, download: secondary actions live in a `Menu` labelled for its row ("More actions for Spiti Valley Circuit"), so screen readers can tell ten menus apart.
4. **Destructive actions come last and are confirmed.** Put them after a `MenuSeparator` with `tone="danger"`, and confirm with `ConfirmDialog`, whose button repeats the verb ("Delete package"). Never a bare red button on a row.
5. **A value that can change is its own control.** A status shows as its pill and opens a menu of the others in place (`QuoteStatusMenu`), not a separate select next to a separate label.
6. **One primary button per screen.** The page header has at most one. When it already appears elsewhere on the screen, for example "New package" in the nav or the empty state, it does not repeat in the header.
7. **Rare actions appear only where they are relevant.** "Add sample packages" belongs in the empty state, not in the header of a full list.
8. **Same verb all the way through.** The button, the dialog and the toast use the same words: "Delete package", then `Deleted "Spiti"`; choosing "Lost", then "Priya marked as lost".
9. **Hover confirms what a click will do.** A linked row tints on hover and shows a focus ring on its whole area when tabbed to; nothing else on the page moves.

## Engineering practices

1. **Native first.** Links are `<a>` (through `next/link`), actions are `<button>`, menus use the `popover` attribute and CSS anchor positioning, dialogs are `<dialog>`. No `div` with `onClick`, no hand-written outside-click or Escape handling, no positioning library.
2. **Never nest interactive elements.** A link inside a link, or a button inside a link, is invalid HTML and breaks screen readers: that is why the row link is an overlay and not a wrapper around the row.
3. **Keyboard parity.** Everything a pointer can do, Tab and Enter can do. Menus open on Enter or Space, focus their first item, move with the arrow keys, Home and End, and close on Escape with focus back on their button.
4. **Name controls for their object.** Repeated controls carry the row's name in their label ("Status for Priya Nair: Sent"), never a bare "Edit" ten times.
5. **One class per property.** Never put two classes that set the same property on one element (`text-fg` and `text-danger-fg`): which wins depends on stylesheet order, not on the order in `className`. Pick variants from a map instead.
6. **Tests query by role and name,** the way a user and a screen reader find things (`getByRole('menuitem', { name: 'Delete' })`), never by class or test id. Every component keeps a `vitest-axe` check.
7. **End-to-end tests use the real gestures.** Open a package by clicking the card, change a status through its menu, delete through "…" and the dialog. If the test has to reach for a hidden shortcut, the UI is wrong.
8. **Inline `style` only for values that must be unique at runtime,** such as an anchor name, with an `eslint-disable` that says why. Everything else is a token class.

## Rules

1. New UI uses a `ui` component or adds one. No one-off buttons or inputs.
2. New values go in `packages/tokens` first.
3. Styling is Tailwind token classes in the component. There are no CSS Modules; shared element defaults live in `packages/ui/src/styles/base.css`.
4. Print: the quote is a table so `thead` and `tfoot` repeat on every page. Anything that must not split gets `break-inside: avoid`.
5. Every loading state is a skeleton, every failure is an error state with a way to retry, and no screen uses `alert()` or `confirm()`: use `useToast` and `ConfirmDialog`.
6. One `<h1>` per page. The quote document's own title is an `<h2>`.
7. A `<label>` names one control. A control made of several parts gets a `FieldGroup`.
8. Every component has an automated accessibility check (`vitest-axe`) in its tests; contrast is enforced by `npm run check:contrast`.
