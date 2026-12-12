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
    const [phone, desktop] = screen.getAllByRole('progressbar', { name: 'Journey progress' });
    // phones: Genève 15:30 -> Bern 17:06 (estimated): 94 %
    expect(phone).toHaveAttribute('aria-valuenow', '94');
    // desktops: the same 94 % of the first half, Genève to Bern, of a line Genève -> Bern -> Zürich
    expect(desktop).toHaveAttribute('aria-valuenow', '47');
  });

  it('puts the disruption in a tooltip on the warning sign after the direction', async () => {
    const situation = { id: 's1', summary: 'Limited train service between Bern and Burgdorf.' };
    render(<Trip event={{ ...base, situationIds: ['s1'] }} type="departure" situations={[situation]} />);
    const [, desktop] = screen.getAllByText(situation.summary); // screen-reader text, phone and desktop layouts
    const sign = desktop.parentElement!;
    expect(sign).toHaveAccessibleDescription(situation.summary);
    await userEvent.hover(sign);
    expect(screen.getAllByText(situation.summary)).toHaveLength(3); // the visible bubble
    await userEvent.unhover(sign);
    expect(screen.getAllByText(situation.summary)).toHaveLength(2);
  });

  it('leaves the service notices out of the details', async () => {
    render(<Trip event={base} type="departure" />);
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getAllByText('Genève')).toHaveLength(2); // the desktop row and the opened phone details
    expect(screen.queryByText('Restaurant')).not.toBeInTheDocument();
  });

  it('fits a trip on one plain row in the list view, the line running up to this station', () => {
    const now = Date.parse('2026-12-09T16:00:00Z');
    const situation = { id: 's1', summary: 'Limited train service' };
    render(<Trip event={{ ...base, situationIds: ['s1'] }} type="departure" now={now} compact situations={[situation]} />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument(); // nothing to expand
    expect(screen.getByRole('article')).toHaveTextContent(/IC 1.*Zürich HB.*Limited train service.*8.*\+4 min/);
    // Genève 15:30 -> Bern 17:06 (estimated), now 16:00: 31 %
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '31');
  });

  it('names the skipped stops, all of them in the tooltip', () => {
    const skippedStops = ['Genève, Vidollet', 'Genève, Vermont', 'Genève, Nations'];
    render(<Trip event={{ ...base, skippedStops }} type="departure" />);
    const [label] = screen.getAllByText('Skips Genève, Vidollet +2');
    expect(label.parentElement).toHaveAccessibleDescription('Doesn’t stop at: Genève, Vidollet, Genève, Vermont, Genève, Nations');
  });

  it('explains a route change the timetable gives no details for', () => {
    render(<Trip event={{ ...base, deviation: true }} type="departure" />);
    const [label] = screen.getAllByText('Route change');
    expect(label.parentElement).toHaveAccessibleDescription(/doesn’t run its usual route today/);
  });

  it('says nothing about the route of a cancelled trip', () => {
    render(<Trip event={{ ...base, cancelled: true, deviation: true, skippedStops: ['Thun'] }} type="departure" />);
    expect(screen.queryByText(/Route change|Skips/)).not.toBeInTheDocument();
  });

  it('offers no details for anything but trains', () => {
    render(<Trip event={{ ...base, line: { ...base.line, name: '10', mode: 'bus' } }} type="departure" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
