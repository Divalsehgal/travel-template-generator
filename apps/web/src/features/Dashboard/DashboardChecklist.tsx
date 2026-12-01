import type { Onboarding } from '@parao/quote';
import { Button, Card } from '@parao/ui';

const STEPS = [
  { key: 'agency', label: 'Set up your agency', detail: 'Name, contact, GSTIN and terms, once.', href: '/settings', action: 'Open settings' },
  { key: 'package', label: 'Add a package', detail: 'A trip you quote often, with days and a price.', href: '/packages/new', action: 'New package' },
  { key: 'quote', label: 'Send your first quote', detail: 'Pick a package, enter the enquiry, send.', href: '/packages', action: 'Pick a package' },
] as const;

/** The first-run guide. It names the next step and hides once all three are done. */
export default function DashboardChecklist({ steps }: { steps: Onboarding }) {
  const next = STEPS.find((s) => !steps[s.key]);
  return (
    <Card className="mb-6">
      <h2 className="mb-4 text-lg">Get set up</h2>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {STEPS.map((s) => (
          <li key={s.key} className="flex items-center justify-between gap-4" data-done={steps[s.key]}>
            <div className="flex flex-col">
              <strong className={steps[s.key] ? 'text-fg-subtle line-through' : undefined}>{s.label}</strong>
              <span className="text-sm text-fg-subtle">{steps[s.key] ? 'Done' : s.detail}</span>
            </div>
            {next?.key === s.key && (
              <Button variant="primary" href={s.href}>
                {s.action}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </Card>
  );
}
