import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '../test/axe';
import { ConfirmDialog } from '../ConfirmDialog';
import { Dialog } from './index';

describe('Dialog', () => {
  it('opens as a modal and closes again', () => {
    const { rerender } = render(
      <Dialog open={false} title="Crop photo" onClose={() => undefined}>
        body
      </Dialog>,
    );
    const dialog = document.querySelector('dialog') as HTMLDialogElement;
    expect(dialog).not.toHaveAttribute('open');
    rerender(
      <Dialog open title="Crop photo" onClose={() => undefined}>
        body
      </Dialog>,
    );
    expect(dialog).toHaveAttribute('open');
    rerender(
      <Dialog open={false} title="Crop photo" onClose={() => undefined}>
        body
      </Dialog>,
    );
    expect(dialog).not.toHaveAttribute('open');
  });

  it('is labelled by its title and shows its actions', async () => {
    const { container } = render(
      <Dialog open title="Crop photo" onClose={() => undefined} actions={<button>Done</button>}>
        body
      </Dialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Crop photo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Done' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('works without actions', () => {
    render(
      <Dialog open title="Info" onClose={() => undefined}>
        body
      </Dialog>,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('asks to close on Escape instead of closing by itself', () => {
    const onClose = vi.fn();
    render(
      <Dialog open title="Crop photo" onClose={onClose}>
        body
      </Dialog>,
    );
    const dialog = document.querySelector('dialog') as HTMLDialogElement;
    const event = new Event('cancel', { cancelable: true });
    fireEvent(dialog, event);
    expect(onClose).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
  });

  it('does not open or close a dialog that is already in that state', () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, 'showModal');
    const { rerender } = render(
      <Dialog open title="T" onClose={() => undefined}>
        x
      </Dialog>,
    );
    rerender(
      <Dialog open title="T" onClose={() => undefined}>
        y
      </Dialog>,
    );
    expect(showModal).toHaveBeenCalledOnce();
    showModal.mockRestore();
  });
});

describe('ConfirmDialog', () => {
  it('asks, and reports which button was chosen', async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog open title="Delete this package?" confirmLabel="Delete package" onConfirm={onConfirm} onCancel={onCancel}>
        It will be removed.
      </ConfirmDialog>,
    );
    expect(screen.getByRole('dialog', { name: 'Delete this package?' })).toHaveTextContent('It will be removed.');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Delete package' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
