import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../Button';
import { Field, Input, Textarea } from '../Field';
import { ToastProvider, useToast } from '../Toast';
import { axe } from '../test/axe';

describe('Field with an action beside its label', () => {
  it('keeps the control named by its label when an action sits beside it, with no accessibility violations', async () => {
    const { container } = render(
      <Field label="Terms" hint="One per line" action={<Button size="sm">Write with AI</Button>}>
        <Textarea defaultValue="" />
      </Field>,
    );
    const box = screen.getByLabelText('Terms');
    expect(box.tagName).toBe('TEXTAREA');
    expect(box).toHaveAccessibleDescription('One per line');
    expect(screen.getByRole('button', { name: 'Write with AI' }).closest('label')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has a title-size input for the field a form leads with', () => {
    render(
      <Field label="Trip name">
        <Input variant="title" defaultValue="Spiti" />
      </Field>,
    );
    const box = screen.getByLabelText('Trip name');
    expect(box).toHaveClass('h-12', 'font-display');
    expect(box).not.toHaveClass('h-8');
  });

  it('has a small button size for actions that sit in a label row', () => {
    render(<Button size="sm">Go</Button>);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('h-6');
    expect(screen.getByRole('button', { name: 'Go' })).not.toHaveClass('h-8');
  });
});

function Undoable() {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={() => toast('Written with AI', 'success', { label: 'Undo', onClick: () => document.body.setAttribute('data-undone', 'yes') })}
    >
      Write
    </button>
  );
}

describe('Toast action', () => {
  it('runs an action and dismisses', async () => {
    render(
      <ToastProvider>
        <Undoable />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Write' }));
    expect(screen.getByRole('status')).toHaveTextContent('Written with AI');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(document.body).toHaveAttribute('data-undone', 'yes');
    expect(screen.queryByRole('status')).toBeNull();
  });
});
