import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { project } from '@/test/fixtures';
import PackageCard from './index';

describe('PackageCard', () => {
  it('shows the cover photo, the name and a line of facts', () => {
    const { container } = render(<PackageCard project={project({ image: 'https://cdn/cover.jpg' })} onDelete={() => undefined} />);
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn/cover.jpg');
    expect(screen.getByRole('link', { name: 'Triund Weekend Trek' })).toHaveAttribute('href', '/packages/p1/edit');
    expect(screen.getByText('3 Days / 2 Nights · ₹6,500 per person')).toBeInTheDocument();
  });

  it('shows the mark in place of a missing photo', () => {
    const { container } = render(<PackageCard project={project({ image: undefined })} onDelete={() => undefined} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('says plainly when there is nothing to show yet', () => {
    render(<PackageCard project={project({ title: '', duration: undefined, price: undefined })} onDelete={() => undefined} />);
    expect(screen.getByRole('link', { name: 'Untitled package' })).toBeInTheDocument();
    expect(screen.getByText('No duration or price yet')).toBeInTheDocument();
  });

  it('shows only the facts it has', () => {
    render(<PackageCard project={project({ price: undefined })} onDelete={() => undefined} />);
    expect(screen.getByText('3 Days / 2 Nights')).toBeInTheDocument();
  });

  it('asks to delete this package', async () => {
    const onDelete = vi.fn();
    const p = project();
    render(<PackageCard project={p} onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions for Triund Weekend Trek' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(p);
  });

  it('names the menu even without a title', () => {
    render(<PackageCard project={project({ title: '' })} onDelete={() => undefined} />);
    expect(screen.getByRole('button', { name: 'More actions for Untitled package' })).toBeInTheDocument();
  });
});
