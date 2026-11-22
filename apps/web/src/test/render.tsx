import { ToastProvider } from '@parao/ui';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';

/** Renders inside the toast provider, as the signed-in app does. */
export const renderApp = (ui: ReactElement): RenderResult => render(ui, { wrapper: ToastProvider });
