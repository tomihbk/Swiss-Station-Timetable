import { render, screen } from '@testing-library/react';
import type { StopEvent } from '../api/types';
import Trip from './Trip';

const base: StopEvent = {
  id: '1',
  cancelled: false,
  deviation: false,
  notices: [],
  situationIds: [],
  operatingDay: '2026-12-09',
  line: { name: 'IC 1', mode: 'rail', category: 'InterCity', categoryShort: 'IC' },
  stop: {
    id: '8507000',
    name: 'Bern',
    time: { planned: '2026-12-09T17:02:00Z', estimated: '2026-12-09T17:06:00Z' },
    delayMinutes: 4,
    platform: { planned: '7', estimated: '8', changed: true },
    occupancy: { firstClass: 'manySeatsAvailable', secondClass: 'standingRoomOnly' },
  },
  origin: { id: '8501008', name: 'Genève', time: { planned: '2026-12-09T15:30:00Z' } },
  destination: { id: '8503000', name: 'Zürich HB', time: { planned: '2026-12-09T18:00:00Z' } },
};

describe('<Trip>', () => {
  it('shows route, delay and platform change on a departure board', () => {
    render(<Trip event={base} type="departure" />);
    expect(screen.getByRole('heading')).toHaveTextContent('Bern ⟶ Zürich HB');
    expect(screen.getByText('+4 min')).toBeInTheDocument();
    expect(screen.getByText(/8 \| Platform change/)).toBeInTheDocument();
    expect(screen.getByLabelText('2nd class: High occupancy')).toBeInTheDocument();
  });

  it('treats small rail delays as on time', () => {
    render(<Trip event={{ ...base, stop: { ...base.stop, delayMinutes: 2 } }} type="arrival" />);
    expect(screen.getByRole('heading')).toHaveTextContent('Genève ⟶ Bern');
    expect(screen.getByText('On Time')).toBeInTheDocument();
  });

  it('shows cancellations', () => {
    render(<Trip event={{ ...base, cancelled: true }} type="departure" />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
  });
});
