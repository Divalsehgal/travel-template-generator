import type { Metadata } from 'next';
import {
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  List,
  ListItem,
  Logo,
  LogoMark,
  Notice,
  Perforation,
  Select,
  Skeleton,
  SkeletonList,
  Stat,
  StatusPill,
  Textarea,
  Thumb,
} from '@parao/ui';
import type { ColorRole } from '@parao/tokens';

export const metadata: Metadata = { title: 'Style guide', robots: { index: false, follow: false } };

// Grouped by job, so the page reads as the system rather than a dump of every role
const GROUPS: ColorRole[][] = [
  ['fg', 'fg-muted', 'fg-subtle', 'focus'],
  ['canvas', 'surface', 'subtle', 'line', 'line-strong'],
  ['primary', 'accent', 'accent-subtle', 'accent-fg'],
  ['ok-fg', 'ok-bg', 'danger-fg', 'danger-bg'],
  ['scene-top', 'scene-mid', 'scene-far', 'scene-ground', 'scene-glow'],
];
const SPACE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];
const ROW = 'flex flex-wrap items-center gap-3';
const NOTE = 'text-sm text-fg-subtle';
const CODE = 'text-xs text-fg-subtle';
const SECTION = 'grid gap-4';
const H2 = 'text-lg';

const Swatches = ({ roles }: { roles: ColorRole[] }) => (
  <div className="flex flex-wrap gap-3">
    {roles.map((t) => (
      <div key={t} className="grid w-22 gap-1">
        {/* eslint-disable-next-line no-restricted-syntax -- the swatch shows whichever token this row names */}
        <span className="h-14 rounded-md border border-line" style={{ background: `var(--theme-${t})` }} />
        <code className={CODE}>{t}</code>
      </div>
    ))}
  </div>
);

export default function Styleguide() {
  return (
    <main className="mx-auto grid max-w-220 gap-12 px-6 pt-12 pb-24">
      <header className="grid gap-3">
        <Logo size={36} />
        <h1 className="text-2xl">Style guide</h1>
        <p className="text-fg-muted">
          Tokens live in <code className={CODE}>packages/tokens</code>, with a light and a dark value for every colour. Components live in{' '}
          <code className={CODE}>packages/ui/src</code>. Nothing else sets colour, type or spacing.
        </p>
      </header>

      <section className={SECTION}>
        <h2 className={H2}>Mark</h2>
        <div className={ROW}>
          <LogoMark size={64} />
          <LogoMark size={32} />
          <LogoMark size={16} />
          <Logo size={40} />
        </div>
        <p className={NOTE}>A trail from a start point to a saffron stop. Parao (पड़ाव) means a halt on a journey.</p>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Colour</h2>
        {GROUPS.map((g) => (
          <Swatches key={g[0]} roles={g} />
        ))}
        <p className={NOTE}>
          Accent is a fill only. As text on a light surface it fails contrast, so text on it uses on-accent and accent text uses accent-fg.
        </p>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Type</h2>
        <div className="grid gap-3">
          <p className="font-display text-hero/tight font-semibold">Quote the trip before they ask</p>
          <h2 className="text-xl">Bricolage Grotesque, headlines</h2>
          <p>Instrument Sans for everything you read, with tabular figures so prices line up: ₹13,125 ₹3,33,900 ₹48,825</p>
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Space</h2>
        <div className="grid gap-2">
          {SPACE.map((n) => (
            <div key={n} className="flex items-center gap-3">
              {/* eslint-disable-next-line no-restricted-syntax -- the bar shows whichever space step this row names */}
              <span className="h-3 rounded-sm bg-accent" style={{ width: `calc(var(--spacing) * ${n})` }} />
              <code className={CODE}>{n}</code>
            </div>
          ))}
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Buttons</h2>
        <div className={ROW}>
          <Button variant="primary">Primary</Button>
          <Button>Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
          <Button variant="primary" size="lg">
            Large
          </Button>
        </div>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Fields</h2>
        <Card className="grid max-w-105 gap-4">
          <Field label="Name">
            <Input defaultValue="Aarav Mehta" />
          </Field>
          <Field label="Trip" hint="Helper text sits under the field.">
            <Select defaultValue="1">
              <option value="1">Triund Weekend Trek</option>
            </Select>
          </Field>
          <Field label="Notes">
            <Textarea rows={3} defaultValue="One item per line" />
          </Field>
        </Card>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Loading and figures</h2>
        <div className={ROW}>
          <Stat label="Waiting for a reply" value="₹48,825" hint="2 sent" />
          <Stat label="Accepted" value="₹3,33,900" hint="1 quote" />
        </div>
        <Skeleton width={240} height={24} />
        <SkeletonList rows={2} label="Loading example" />
      </section>

      <section className={SECTION}>
        <h2 className={H2}>Status, notice, signature</h2>
        <div className={ROW}>
          {(['draft', 'sent', 'accepted', 'lost'] as const).map((s) => (
            <StatusPill key={s} status={s} />
          ))}
        </div>
        <Notice>
          Your agency name and contact are blank. <a href="/settings">Set up agency</a>
        </Notice>
        <Card>
          <p>Price block</p>
          <Perforation />
          <p>Itinerary</p>
        </Card>
      </section>

      <section className={SECTION}>
        <h2 className={H2}>List and empty state</h2>
        <List>
          <ListItem thumb={<Thumb />} title="Triund Weekend Trek" meta="3 Days / 2 Nights  ·  ₹6,500 per person">
            <Button>Edit</Button>
            <Button variant="primary">Make a quote</Button>
          </ListItem>
          <ListItem thumb={<Thumb />} title="Spiti Valley Circuit" meta="7 Days / 6 Nights  ·  ₹24,000 per person">
            <Button>Edit</Button>
            <Button variant="primary">Make a quote</Button>
          </ListItem>
        </List>
        <EmptyState title="No packages yet" actions={<Button variant="primary">Add your first package</Button>}>
          A package is a trip you quote often.
        </EmptyState>
      </section>
    </main>
  );
}
