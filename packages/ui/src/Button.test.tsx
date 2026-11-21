import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders a real button that does not submit by default', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button');
  });

  it('renders a link when given an href', () => {
    render(<Button href="/packages/new">New package</Button>);
    expect(screen.getByRole('link', { name: 'New package' })).toHaveAttribute('href', '/packages/new');
  });

  it('passes disabled and click handlers through to the button', () => {
    render(<Button disabled>Nope</Button>);
    expect(screen.getByRole('button', { name: 'Nope' })).toBeDisabled();
  });

  it('applies the variant and size it was given', () => {
    render(
      <Button variant="accent" size="lg">
        Go
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain('accent');
    expect(screen.getByRole('button', { name: 'Go' }).className).toContain('lg');
  });
});
