import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/render';
import RefreshBar from './RefreshBar';

describe('<RefreshBar>', () => {
  it('shows how old the board is and refreshes on demand', async () => {
    const onRefresh = vi.fn();
    renderApp(<RefreshBar updatedAt={Date.now() - 3 * 60_000} loading={false} onRefresh={onRefresh} compact={false} onToggleCompact={() => {}} />);
    expect(screen.getByText(/Updated 3 minutes ago/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenCalledOnce();
  });

  it('is disabled while loading', () => {
    renderApp(<RefreshBar updatedAt={Date.now()} loading onRefresh={() => {}} compact={false} onToggleCompact={() => {}} />, { lang: 'de' });
    expect(screen.getByRole('button', { name: 'Aktualisieren' })).toBeDisabled();
  });

  it('switches the compact view', async () => {
    const onToggleCompact = vi.fn();
    renderApp(<RefreshBar updatedAt={Date.now()} loading={false} onRefresh={() => {}} compact onToggleCompact={onToggleCompact} />);
    const button = screen.getByRole('button', { name: 'List' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(button);
    expect(onToggleCompact).toHaveBeenCalledOnce();
  });
});
