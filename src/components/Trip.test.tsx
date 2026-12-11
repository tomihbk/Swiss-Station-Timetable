import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { StopEvent } from '../api/types';
import { renderApp as render } from '../test/render';
import Trip from './Trip';

const base: StopEvent = {
  id: '1',
  cancelled: false,
  deviation: false,
  notices: ['Restaurant'],
  situationIds: [],
  operatingDay: '2026-12-09',
  line: { name: 'IC 1', mode: 'rail', category: 'InterCity', categoryShort: 'IC' },
  stop: {
    id: '8507000',
    name: 'Bern',
    time: { planned: '2026-12-09T17:02:00Z', estimated: '2026-12-09T17:06:00Z' },
    delayMinutes: 4,
    platform: { planned: '7', estimated: '8', changed: true },
  },
  origin: { id: '8501008', name: 'Genève', time: { planned: '2026-12-09T15:30:00Z' } },
  destination: { id: '8503000', name: 'Zürich HB', time: { planned: '2026-12-09T18:00:00Z' } },
};

// Both the phone and the desktop layout are in the DOM (CSS picks one), hence getAll*.
describe('<Trip>', () => {
  it('shows route, delay and platform change on a departure board', () => {
    render(<Trip event={base} type="departure" />);
    expect(screen.getByRole('heading')).toHaveTextContent('Bern ⟶ Zürich HB');
    expect(screen.getAllByText('+4 min')).toHaveLength(2);
    expect(screen.getAllByText(/8 · Platform change/)).toHaveLength(2);
  });

  it('treats small rail delays as on time', () => {
    render(<Trip event={{ ...base, stop: { ...base.stop, delayMinutes: 2 } }} type="arrival" />);
    expect(screen.getByRole('heading')).toHaveTextContent('Genève ⟶ Bern');
    expect(screen.getAllByText('On time')).toHaveLength(2);
  });

  it('shows cancellations without progress', () => {
    render(<Trip event={{ ...base, cancelled: true }} type="departure" />);
    expect(screen.getAllByText('Cancelled')).toHaveLength(2);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('counts down on live boards and shows the journey progress', () => {
    const now = Date.parse('2026-12-09T17:00:00Z');
    render(<Trip event={base} type="departure" now={now} live />);
    expect(screen.getAllByText('in 6 min')).toHaveLength(2); // estimated 17:06
    // 15:30 -> 18:00, now 17:00: 60 %
    expect(screen.getByRole('progressbar', { name: 'Journey progress' })).toHaveAttribute('aria-valuenow', '60');
  });

  it('expands details with notices and the trip disruptions', async () => {
    const situation = { id: 's1', summary: 'Construction work between Bern and Thun' };
    render(<Trip event={{ ...base, situationIds: ['s1'] }} type="departure" situations={[situation]} />);
    expect(screen.queryByText('Restaurant')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByText('Restaurant')).toBeInTheDocument();
    expect(screen.getByText(situation.summary)).toBeInTheDocument();
  });
});
