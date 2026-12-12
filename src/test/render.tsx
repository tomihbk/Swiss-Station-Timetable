import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { Language } from '../api/types';
import { I18nProvider } from '../i18n';

/** Renders inside the app's providers (English unless asked otherwise). */
export function renderApp(ui: ReactElement, { lang = 'en', ...options }: RenderOptions & { lang?: Language } = {}) {
  return render(
    <I18nProvider initial={lang}>
      <MemoryRouter>{ui}</MemoryRouter>
    </I18nProvider>,
    options,
  );
}
