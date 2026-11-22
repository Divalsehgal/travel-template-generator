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
import styles from './styleguide.module.scss';

export const metadata: Metadata = { title: 'Style guide', robots: { index: false, follow: false } };

const INK = ['--ink-950', '--ink-900', '--ink-700', '--ink-500', '--ink-300'];
const SURFACE = ['--paper', '--canvas', '--mist', '--line', '--line-strong'];
const ACCENT = ['--saffron-500', '--saffron-600', '--saffron-100'];
const MEANING = ['--ok-600', '--ok-100', '--bad-600', '--bad-100'];
const SPACE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24];

const Swatches = ({ tokens }: { tokens: string[] }) => (
  <div className={styles.swatches}>
    {tokens.map((t) => (
      <div key={t}>
        <span style={{ background: `var(${t})` }} />
        <code>{t.slice(2)}</code>
      </div>
    ))}
  </div>
);

export default function Styleguide() {
  return (
    <main className={styles.page}>
      <header>
        <Logo size={36} />
        <h1>Style guide</h1>
        <p>
          Tokens live in <code>packages/ui/src/tokens.css</code>. Components live in <code>packages/ui/src</code>. Nothing else sets colour, type or spacing.
        </p>
      </header>

      <section>
        <h2>Mark</h2>
        <div className={styles.row}>
          <LogoMark size={64} />
          <LogoMark size={32} />
          <LogoMark size={16} />
          <Logo size={40} />
        </div>
        <p className={styles.note}>A trail from a start point to a saffron stop. Parao (पड़ाव) means a halt on a journey.</p>
      </section>

      <section>
        <h2>Colour</h2>
        <Swatches tokens={INK} />
        <Swatches tokens={SURFACE} />
        <Swatches tokens={ACCENT} />
        <Swatches tokens={MEANING} />
        <p className={styles.note}>Saffron is a fill only. As text on white it fails contrast, so it always sits under ink.</p>
      </section>

      <section>
        <h2>Type</h2>
        <div className={styles.type}>
          <p className={styles.sampleDisplay}>Quote the trip before they ask</p>
          <h2>Bricolage Grotesque, headlines</h2>
          <p>Instrument Sans for everything you read, with tabular figures so prices line up: ₹13,125 ₹3,33,900 ₹48,825</p>
        </div>
      </section>

      <section>
        <h2>Space</h2>
        <div className={styles.space}>
          {SPACE.map((n) => (
            <div key={n}>
              <span style={{ width: `var(--s-${n})` }} />
              <code>s-{n}</code>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Buttons</h2>
        <div className={styles.row}>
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

      <section>
        <h2>Fields</h2>
        <Card className={styles.form}>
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

      <section>
        <h2>Loading and figures</h2>
        <div className={styles.row}>
          <Stat label="Waiting for a reply" value="₹48,825" hint="2 sent" />
          <Stat label="Accepted" value="₹3,33,900" hint="1 quote" />
        </div>
        <Skeleton width={240} height={24} />
        <SkeletonList rows={2} label="Loading example" />
      </section>

      <section>
        <h2>Status, notice, signature</h2>
        <div className={styles.row}>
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

      <section>
        <h2>List and empty state</h2>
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
