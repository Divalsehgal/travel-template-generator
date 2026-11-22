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

  it('keeps its accessible name and description when it is a link', () => {
    render(
      <Button href="/x" aria-label="Nudge Priya on WhatsApp" aria-describedby="why">
        Nudge
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Nudge Priya on WhatsApp' });
    expect(link).toHaveAttribute('aria-describedby', 'why');
  });

  it('opens an external link in a new tab that can not reach back', () => {
    render(
      <Button href="https://wa.me/91" external>
        WhatsApp
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'WhatsApp' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps an ordinary link in the same tab', () => {
    render(<Button href="/x">Go</Button>);
    expect(screen.getByRole('link', { name: 'Go' })).not.toHaveAttribute('target');
  });
});
