import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field, Input, Select, Textarea } from './index';

describe('Field', () => {
  it('labels its control so it can be found by label text', () => {
    render(
      <Field label="Name">
        <Input defaultValue="Aarav" />
      </Field>,
    );
    expect(screen.getByLabelText('Name')).toHaveValue('Aarav');
  });

  it('shows the hint under the control', () => {
    render(
      <Field label="Trip" hint="Pick one">
        <Select defaultValue="a">
          <option value="a">A</option>
        </Select>
      </Field>,
    );
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });

  it('renders a multi-line control for text areas', () => {
    render(
      <Field label="Notes">
        <Textarea defaultValue="one" rows={3} />
      </Field>,
    );
    expect(screen.getByLabelText('Notes').tagName).toBe('TEXTAREA');
  });
});
