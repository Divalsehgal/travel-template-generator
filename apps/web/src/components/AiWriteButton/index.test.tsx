import { ToastProvider } from '@parao/ui';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import AiWriteButton from './index';

const ai = { enabled: true, left: 7 as number | null, pro: false, write: vi.fn() };
vi.mock('@/hooks/useAiWrite', () => ({ useAiWrite: () => ai }));

beforeEach(() => {
  Object.assign(ai, { enabled: true, left: 7, pro: false });
  ai.write.mockReset();
});

/** A textarea and its button, the way a screen uses them. */
function Day({ initial = 'rohtang snow point' }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <ToastProvider>
      <label>
        Day 2 details
        <textarea value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <AiWriteButton field="dayDetails" label="Day 2 details" value={value} onChange={setValue} context={{ trip: 'Manali' }} />
    </ToastProvider>
  );
}
const button = () => screen.getByRole('button', { name: 'Write with AI: Day 2 details' });
const box = () => screen.getByLabelText('Day 2 details');

describe('AiWriteButton', () => {
  it('shows what is left today, with no accessibility violations', async () => {
    const { container } = render(<Day />);
    expect(button()).toHaveTextContent('Write with AI'); // the spoken name starts with the visible words (WCAG 2.5.3)
    expect(screen.getByText('7 left today')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('is hidden when AI is off', () => {
    ai.enabled = false;
    render(<Day />);
    expect(screen.queryByRole('button', { name: /with AI/ })).toBeNull();
  });

  it('is disabled under 3 characters', () => {
    render(<Day initial="ab" />);
    expect(button()).toBeDisabled();
  });

  it('replaces the text and offers Undo', async () => {
    ai.write.mockResolvedValue('You drive up to the snow point at Rohtang.');
    render(<Day />);
    await userEvent.click(button());
    expect(ai.write).toHaveBeenCalledWith('dayDetails', 'rohtang snow point', { trip: 'Manali' });
    expect(box()).toHaveValue('You drive up to the snow point at Rohtang.');
    expect(screen.getByRole('status')).toHaveTextContent('Written with AI');
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(box()).toHaveValue('rohtang snow point');
  });

  it('drops a result when the field changed meanwhile', async () => {
    let finish: (t: string) => void = () => undefined;
    ai.write.mockReturnValue(new Promise<string>((r) => (finish = r)));
    render(<Day />);
    await userEvent.click(button());
    expect(button()).toHaveAttribute('aria-busy', 'true');
    await userEvent.type(box(), ' lunch');
    finish('You drive up.');
    await screen.findByRole('button', { name: 'Write with AI: Day 2 details' });
    expect(box()).toHaveValue('rohtang snow point lunch');
    expect(screen.queryByText('Written with AI')).toBeNull();
  });

  it('keeps the text and shows the error on failure', async () => {
    ai.write.mockRejectedValue(new Error('No rewrites left today'));
    render(<Day />);
    await userEvent.click(button());
    expect(await screen.findByRole('alert')).toHaveTextContent('No rewrites left today');
    expect(box()).toHaveValue('rohtang snow point');
  });

  it('at zero, says so and points Free accounts to Pro', () => {
    ai.left = 0;
    const { unmount } = render(<Day />);
    // Still clickable: a count from yesterday must not block today; the server decides
    expect(button()).toBeEnabled();
    expect(screen.getByText('No rewrites left today')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go Pro for 100 a day' })).toHaveAttribute('href', expect.stringMatching(/^\/billing\/?$/));
    unmount();
    ai.pro = true;
    render(<Day />);
    expect(screen.queryByRole('link', { name: /Go Pro/ })).toBeNull();
  });

  it('shows no count before the server has answered', () => {
    ai.left = null;
    render(<Day />);
    expect(screen.queryByText(/left today/)).toBeNull();
    expect(button()).toBeEnabled();
  });
});
