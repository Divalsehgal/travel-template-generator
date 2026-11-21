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

## Tokens (`src/design/tokens.css`)

Single source of truth. Components read these; nothing sets raw colour, size or spacing.

- **Ink**: `--ink-950/900/700/500/300`, blue-black. Text and the primary button.
- **Surfaces**: `--paper`, `--canvas`, `--mist`, `--line`, `--line-strong`.
- **Accent**: `--saffron-500/600/100`. A **fill only**: it fails contrast as text, so it always sits under ink. Used for the main marketing CTA, the mark and the numbered steps.
- **Meaning only**: `--ok-*`, `--bad-*`.
- **Type**: Bricolage Grotesque (headlines), Instrument Sans (text). Tabular figures everywhere so prices align. Both loaded with `next/font`.
- **Space**: 4px grid, `--s-1` to `--s-24`.
- **Radius**: controls 8, cards 12, large surfaces 16.
- **Motion**: one easing curve, 120ms and 200ms. `prefers-reduced-motion` respected.

The agency's own brand colour is separate from Parao's: it colours the **quote document only**, so a quote looks like the agency's, not ours.

## Components (`src/components/ui`)

Button (primary, secondary, ghost, accent; renders a link when given `href`), Field with Input, Textarea and Select, Card, StatusPill, Notice, Perforation, EmptyState, List and ListItem and Thumb, Stack, Row and PageHeader, Logo and LogoMark.
Other shared pieces: `QuoteDocument` (the printable quote), `ImageUpload` and `ImageCropper`, `AppShell`, and `components/marketing/*`.
See them all at `/styleguide`.

## Rules

1. New UI uses a `ui` component or adds one. No one-off buttons or inputs.
2. New values go in `tokens.css` first.
3. CSS Modules in Next require every selector to contain a local class: no bare `thead`, `a`, `td` rules.
4. Print: the quote is a table so `thead` and `tfoot` repeat on every page. Anything that must not split gets `break-inside: avoid`.
