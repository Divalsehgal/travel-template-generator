import { Button, Field, Input, Row, Textarea } from '@parao/ui';

export interface Day {
  /** A client-only id, so rows keep their identity when one above is removed */
  key: number;
  title: string;
  description: string;
}

interface Props {
  day: Day;
  position: number;
  onChange: (patch: Partial<Day>) => void;
  onRemove: () => void;
}

/** One day of the itinerary: a title, some detail, and a way to remove it. */
export default function DayRow({ day, position, onChange, onRemove }: Props) {
  return (
    <Row gap={3} style={{ alignItems: 'flex-start' }}>
      <div style={{ flex: '0 0 40%' }}>
        <Field label={`Day ${position} title`}>
          <Input value={day.title} onChange={(e) => onChange({ title: e.target.value })} />
        </Field>
      </div>
      <Field label={`Day ${position} details`}>
        <Textarea rows={2} value={day.description} onChange={(e) => onChange({ description: e.target.value })} />
      </Field>
      <Button variant="ghost" style={{ marginTop: 20 }} onClick={onRemove} aria-label={`Remove day ${position}`}>
        Remove
      </Button>
    </Row>
  );
}
