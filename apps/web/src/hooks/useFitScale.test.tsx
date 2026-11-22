import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFitScale } from './useFitScale';

type Callback = (entries: { contentRect: { width: number } }[]) => void;
let callback: Callback = () => undefined;
const disconnect = vi.fn();

class FakeObserver {
  constructor(cb: Callback) {
    callback = cb;
  }
  observe() {}
  unobserve() {}
  disconnect = disconnect;
}

function Probe() {
  const { ref, scale } = useFitScale(800);
  return (
    <div ref={ref} data-testid="box">
      {scale}
    </div>
  );
}

describe('useFitScale', () => {
  afterEach(() => {
    disconnect.mockReset();
    vi.unstubAllGlobals();
  });

  it('shrinks the sheet to the width it has', () => {
    vi.stubGlobal('ResizeObserver', FakeObserver);
    render(<Probe />);
    act(() => callback([{ contentRect: { width: 400 } }]));
    expect(screen.getByTestId('box')).toHaveTextContent('0.5');
  });

  it('never scales up past full size', () => {
    vi.stubGlobal('ResizeObserver', FakeObserver);
    render(<Probe />);
    act(() => callback([{ contentRect: { width: 1600 } }]));
    expect(screen.getByTestId('box')).toHaveTextContent('1');
  });

  it('ignores an empty notification', () => {
    vi.stubGlobal('ResizeObserver', FakeObserver);
    render(<Probe />);
    act(() => callback([]));
    expect(screen.getByTestId('box')).toHaveTextContent('1');
  });

  it('stops watching when it goes away', () => {
    vi.stubGlobal('ResizeObserver', FakeObserver);
    const { unmount } = render(<Probe />);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it('does nothing when the ref is never attached', () => {
    vi.stubGlobal('ResizeObserver', FakeObserver);
    const { result } = renderHook(() => useFitScale(800));
    expect(result.current.scale).toBe(1);
    expect(disconnect).not.toHaveBeenCalled();
  });
});
