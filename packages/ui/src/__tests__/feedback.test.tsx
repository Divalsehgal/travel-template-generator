import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '../test/axe';
import { Button } from '../Button';
import { Field, FieldGroup, Input } from '../Field';
import { PageHeader } from '../Layout';
import { Skeleton, SkeletonCards, SkeletonForm, SkeletonHeader, SkeletonList, SkeletonStats, SkeletonTable } from '../Skeleton';
import { SkipLink } from '../SkipLink';
import { Stat, StatGroup } from '../Stat';

describe('Skeleton', () => {
  it('draws a decorative block of the size it is given', () => {
    const { container } = render(<Skeleton width={120} height={20} />);
    const block = container.firstChild as HTMLElement;
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block.style.width).toBe('120px');
    expect(block.style.height).toBe('20px');
  });

  it('announces a loading list once, not once per placeholder', async () => {
    const { container } = render(<SkeletonList rows={3} label="Loading packages" />);
    const region = screen.getByRole('status', { name: 'Loading packages' });
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(region.children).toHaveLength(3);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('defaults to three rows labelled Loading', () => {
    render(<SkeletonList />);
    expect(screen.getByRole('status', { name: 'Loading' }).children).toHaveLength(3);
  });
});

describe('Stat and SkipLink', () => {
  it('shows a label, the figure and optional context', () => {
    const { rerender } = render(<Stat label="Accepted" value="₹33,900" hint="3 quotes" />);
    expect(screen.getByText('Accepted')).toBeInTheDocument();
    expect(screen.getByText('₹33,900')).toBeInTheDocument();
    expect(screen.getByText('3 quotes')).toBeInTheDocument();
    rerender(<Stat label="Accepted" value="₹33,900" />);
    expect(screen.queryByText('3 quotes')).not.toBeInTheDocument();
  });

  it('holds several figures in one container', () => {
    const { container } = render(
      <StatGroup>
        <Stat label="Sent" value="2" />
        <Stat label="Accepted" value="1" />
      </StatGroup>,
    );
    expect(container.firstElementChild?.children).toHaveLength(2);
  });

  it('links to the main content, and to another target when asked', () => {
    const { rerender } = render(<SkipLink />);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    rerender(<SkipLink target="content" />);
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#content');
  });
});

describe('Button loading', () => {
  it('disables itself and says it is busy while loading', () => {
    render(<Button loading>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('is not busy by default, and a disabled button stays disabled', () => {
    const { rerender } = render(<Button>Save</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
    rerender(<Button disabled>Save</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe('Field errors', () => {
  it('links the message to the control and marks it invalid', async () => {
    const { container } = render(
      <Field label="Name" hint="As on the ID" error="Enter a name">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText(/Name/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toHaveLength(2);
    expect(screen.getByText('Enter a name')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('adds no error markup when there is no error', () => {
    render(
      <Field label="Name">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText('Name');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('leaves a non-element child as it is', () => {
    render(<Field label="Static">plain text</Field>);
    expect(screen.getByText('plain text')).toBeInTheDocument();
  });
});

describe('FieldGroup', () => {
  it('names a group of controls, and leaves each control with its own name', async () => {
    const { container } = render(
      <FieldGroup label="Cover photo">
        <button>Change</button>
        <button>Remove</button>
      </FieldGroup>,
    );
    expect(screen.getByRole('group', { name: 'Cover photo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('PageHeader description', () => {
  it('shows the line of context under the title', () => {
    render(<PageHeader title="Packages" description="The trips you quote often." />);
    expect(screen.getByText('The trips you quote often.')).toBeInTheDocument();
  });
});

describe('layout skeletons', () => {
  it('announce loading once and hide their blocks from assistive tech', () => {
    render(
      <>
        <SkeletonHeader action />
        <SkeletonStats count={3} />
        <SkeletonTable rows={2} label="Loading table" />
        <SkeletonCards count={2} label="Loading cards" />
        <SkeletonForm sections={1} label="Loading form" />
      </>,
    );
    expect(screen.getByRole('status', { name: 'Loading table' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status', { name: 'Loading cards' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading form' })).toBeInTheDocument();
    expect(screen.getAllByRole('status')).toHaveLength(3);
  });
});
