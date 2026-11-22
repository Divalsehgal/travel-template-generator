import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { PageHeader, Row, Stack } from './Layout';
import { List, ListItem, Thumb } from './List';
import { Logo, LogoMark } from './Logo';
import { Notice } from './Notice';
import { Perforation } from './Perforation';
import { axe } from './test/axe';

describe('Card and Notice', () => {
  it('wraps content in a section', () => {
    render(<Card aria-label="box">inside</Card>);
    expect(screen.getByRole('region', { name: 'box' })).toHaveTextContent('inside');
  });

  it('announces a notice politely', () => {
    render(<Notice>Set up your agency</Notice>);
    expect(screen.getByRole('status')).toHaveTextContent('Set up your agency');
  });
});

describe('EmptyState', () => {
  it('shows the title, the explanation and the actions', () => {
    render(
      <EmptyState title="No packages yet" actions={<button>Add one</button>}>
        A package is a trip you quote often.
      </EmptyState>,
    );
    expect(screen.getByRole('heading', { name: 'No packages yet' })).toBeInTheDocument();
    expect(screen.getByText('A package is a trip you quote often.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add one' })).toBeInTheDocument();
  });

  it('works with only a title', () => {
    render(<EmptyState title="Nothing here" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});

describe('List', () => {
  it('renders rows with a title, meta line and actions', () => {
    render(
      <List>
        <ListItem title="Triund" meta="3 Days" thumb={<Thumb src="/a.jpg" />}>
          <button>Edit</button>
        </ListItem>
        <ListItem title="Spiti" thumb={<Thumb />} />
      </List>,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('3 Days')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });
});

describe('Layout', () => {
  it('puts the title and actions in the page header', () => {
    render(
      <PageHeader title="Packages">
        <button>New</button>
      </PageHeader>,
    );
    expect(screen.getByRole('heading', { name: 'Packages' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument();
  });

  it('omits the actions wrapper when there are no actions', () => {
    const { container } = render(<PageHeader title="Only title" />);
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  it('turns the gap prop into a spacing token', () => {
    const { container } = render(
      <Stack gap={6}>
        <Row gap={2}>x</Row>
      </Stack>,
    );
    expect((container.firstChild as HTMLElement).style.gap).toBe('var(--s-6)');
    expect(((container.firstChild as HTMLElement).firstChild as HTMLElement).style.gap).toBe('var(--s-2)');
  });
});

describe('Brand pieces', () => {
  it('draws the mark at the requested size, hidden from screen readers', () => {
    const { container } = render(<LogoMark size={40} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '40');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('writes the product name next to the mark', () => {
    render(<Logo />);
    expect(screen.getByText('Parao')).toBeInTheDocument();
  });

  it('hides the decorative tear line from assistive tech', () => {
    const { container } = render(<Perforation />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('accessibility of the primitives', () => {
  it('has no automatically detectable violations', async () => {
    const { container } = render(
      <main>
        <PageHeader title="Packages" description="Trips you quote often">
          <button>New</button>
        </PageHeader>
        <Notice>Set up your agency</Notice>
        <EmptyState title="No packages yet" actions={<button>Add one</button>}>
          A package is a trip.
        </EmptyState>
        <List>
          <ListItem title="Triund" meta="3 Days">
            <button>Edit</button>
          </ListItem>
        </List>
        <Logo />
      </main>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
