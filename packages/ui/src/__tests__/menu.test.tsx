import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { List, ListItem } from '../List';
import { Menu, MenuItem, MenuSeparator } from '../Menu';
import { RowLink } from '../RowLink';
import { axe } from '../test/axe';

const hidePopover = vi.fn();
HTMLElement.prototype.hidePopover = hidePopover;
afterEach(() => hidePopover.mockReset());

function Actions({ onDelete = vi.fn() }: { onDelete?: () => void }) {
  return (
    <Menu label="More actions for Spiti">
      <MenuItem href="/packages/p1/edit">Edit</MenuItem>
      <MenuSeparator />
      <MenuItem tone="danger" onSelect={onDelete}>
        Delete
      </MenuItem>
    </Menu>
  );
}

describe('Menu', () => {
  it('is one labelled button that opens a menu of its actions, with no accessibility violations', async () => {
    const { container } = render(<Actions />);
    const button = screen.getByRole('button', { name: 'More actions for Spiti' });
    expect(button).toHaveAttribute('aria-haspopup', 'menu');
    const menu = screen.getByRole('menu', { name: 'More actions for Spiti', hidden: true });
    expect(button).toHaveAttribute('popovertarget', menu.id);
    // A destructive item reads as one: its own colour, not the neutral one competing with it
    const del = screen.getByRole('menuitem', { name: 'Delete', hidden: true });
    expect(del).toHaveClass('text-danger-fg');
    expect(del).not.toHaveClass('text-fg');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('runs an action and closes, and closes when a link in it is followed', async () => {
    const onDelete = vi.fn();
    render(<Actions onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledOnce();
    expect(hidePopover).toHaveBeenCalledOnce();
    const edit = screen.getByRole('menuitem', { name: 'Edit' });
    edit.addEventListener('click', (e) => e.preventDefault()); // jsdom can not navigate
    fireEvent.click(edit);
    expect(hidePopover).toHaveBeenCalledTimes(2);
  });

  it('focuses the first item when it opens, and nothing when it closes', () => {
    render(<Actions />);
    const menu = screen.getByRole('menu', { hidden: true });
    fireEvent(menu, Object.assign(new Event('toggle'), { newState: 'closed' }));
    expect(document.activeElement).toBe(document.body);
    fireEvent(menu, Object.assign(new Event('toggle'), { newState: 'open' }));
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
  });

  it('moves between items with the arrow keys, Home and End, wrapping round', () => {
    render(<Actions />);
    const menu = screen.getByRole('menu', { hidden: true });
    const [edit, del] = screen.getAllByRole('menuitem');
    edit?.focus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(del).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(edit).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(del).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(edit).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    expect(del).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'a' });
    expect(del).toHaveFocus();
  });

  it('can show something else on its button, and offer a choice of one', () => {
    render(
      <Menu label="Status: Sent" trigger={<span>Sent</span>}>
        <MenuItem checked onSelect={vi.fn()}>
          Sent
        </MenuItem>
        <MenuItem checked={false} onSelect={vi.fn()}>
          Lost
        </MenuItem>
      </Menu>,
    );
    expect(screen.getByRole('button', { name: 'Status: Sent' })).toHaveTextContent('Sent');
    expect(screen.getByRole('menuitemradio', { name: 'Sent' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('menuitemradio', { name: 'Lost' })).toHaveAttribute('aria-checked', 'false');
  });
});

describe('RowLink and linked rows', () => {
  it('is a plain link named by its own text', () => {
    render(<RowLink href="/quotes/q1">Priya</RowLink>);
    expect(screen.getByRole('link', { name: 'Priya' })).toHaveAttribute('href', '/quotes/q1');
  });

  it('makes a whole list row the link, keeping its actions apart, with no accessibility violations', async () => {
    const { container } = render(
      <List>
        <ListItem href="/quotes/q1" title="Priya" meta="Spiti">
          <button type="button">Nudge</button>
        </ListItem>
        <ListItem title="Plain row" />
      </List>,
    );
    expect(screen.getByRole('link', { name: 'Priya' })).toHaveAttribute('href', '/quotes/q1');
    expect(screen.getByRole('button', { name: 'Nudge' }).parentElement).toHaveClass('z-10');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
