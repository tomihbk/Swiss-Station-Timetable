import { render, screen } from '@testing-library/react';
import { formatAgo, I18nProvider, initialLanguage, useI18n } from '.';
import { MESSAGES } from './messages';

const Probe = () => {
  const { t } = useI18n();
  return <p>{t('results.count', { n: 20 })}</p>;
};

describe('i18n', () => {
  afterEach(() => localStorage.clear());

  it('has every key in every language', () => {
    const keys = Object.keys(MESSAGES.en).sort();
    for (const lang of ['de', 'fr', 'it'] as const) expect(Object.keys(MESSAGES[lang]).sort()).toEqual(keys);
  });

  it('interpolates variables', () => {
    render(
      <I18nProvider initial="fr">
        <Probe />
      </I18nProvider>,
    );
    expect(screen.getByText('20 résultats')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('fr');
  });

  it('prefers the saved language, then the browser one', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['it-CH', 'de']);
    expect(initialLanguage()).toBe('it');
    localStorage.setItem('lang', 'de');
    expect(initialLanguage()).toBe('de');
  });

  it('formats relative times', () => {
    const now = Date.parse('2026-12-11T12:00:00Z');
    expect(formatAgo('en', now - 10_000, now)).toBe('now');
    expect(formatAgo('en', now - 3 * 60_000, now)).toBe('3 minutes ago');
    expect(formatAgo('de', now - 3 * 60_000, now)).toBe('vor 3 Minuten');
  });
});
