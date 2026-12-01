import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import RecentChips from './index';

describe('RecentChips', () => {
  it('fills a single value, hiding the one already there, with no accessibility violations', async () => {
    const onPick = vi.fn();
    const { container } = render(<RecentChips label="location" values={['Leh', 'Kaza']} current="Leh" mode="value" onPick={onPick} />);
    const group = screen.getByRole('group', { name: 'Recent location' });
    expect(group).toHaveTextContent('Kaza');
    expect(screen.queryByRole('button', { name: 'Leh' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Kaza' }));
    expect(onPick).toHaveBeenCalledWith('Kaza');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('appends a line and hides lines already there', async () => {
    const onPick = vi.fn();
    render(<RecentChips label="terms" values={['50% advance', 'No refunds']} current={'50% ADVANCE\n'} mode="line" onPick={onPick} />);
    expect(screen.queryByRole('button', { name: '50% advance' })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'No refunds' }));
    expect(onPick).toHaveBeenCalledWith('50% ADVANCE\nNo refunds');
  });

  it('starts a list with the line when the field is empty', async () => {
    const onPick = vi.fn();
    render(<RecentChips label="terms" values={['No refunds']} current="" mode="line" onPick={onPick} />);
    await userEvent.click(screen.getByRole('button', { name: 'No refunds' }));
    expect(onPick).toHaveBeenCalledWith('No refunds');
  });

  it('renders nothing when no chip is left', () => {
    const { container } = render(<RecentChips label="location" values={['Leh']} current="leh" mode="value" onPick={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
    const none = render(<RecentChips label="terms" values={undefined} current="" mode="line" onPick={vi.fn()} />);
    expect(none.container).toBeEmptyDOMElement();
  });
});
