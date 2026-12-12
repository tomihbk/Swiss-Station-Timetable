import { screen } from '@testing-library/react';
import type { Formation, StopEvent, Vehicle } from '../api/types';
import { renderApp } from '../test/render';
import CoachOrder from './CoachOrder';

const vehicle = (v: Partial<Vehicle>): Vehicle => ({
  kind: 'coach',
  classes: [],
  sectors: [],
  closed: false,
  groups: false,
  unstaffed: false,
  offers: [],
  noPassageBefore: false,
  noPassageAfter: false,
  ...v,
});

const formation: Formation = {
  trainNumber: '829',
  operator: '11',
  stop: { uic: 8507000, name: 'Bern', track: '2' },
  sectors: ['A', 'B', 'C'],
  vehicles: [
    vehicle({ kind: 'gap', sectors: ['A'] }),
    vehicle({ kind: 'locomotive', sectors: ['A'] }),
    vehicle({ number: 1, classes: [1], sectors: ['A', 'B'], offers: ['wheelchair', 'business'] }),
    vehicle({ kind: 'restaurant', number: 4, classes: [2], sectors: ['B'] }),
    vehicle({ number: 9, classes: [2], sectors: ['C'], offers: ['bike'], closed: true }),
  ],
};

const event = { id: 'e1', line: { name: 'IC8', mode: 'rail', operator: '11', trainNumber: '829' }, operatingDay: '2026-12-11' } as StopEvent;

describe('<CoachOrder>', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('draws the coaches under their sectors with a legend', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(formation), { status: 200 }));
    renderApp(<CoachOrder event={event} stationId="ch:1:sloid:7000" />);

    expect(await screen.findByRole('heading', { name: 'Coach order' })).toBeInTheDocument();
    expect(screen.getByText('Platform 2')).toBeInTheDocument();
    const url = new URL(fetchMock.mock.calls[0][0] as string, 'http://x');
    expect(Object.fromEntries(url.searchParams)).toEqual({ operator: '11', train: '829', date: '2026-12-11', stop: 'ch:1:sloid:7000' });

    expect(screen.getByText('Coach 1, 1st class, A/B')).toBeInTheDocument();
    expect(screen.getByText('Coach 4, Restaurant, 2nd class, B')).toBeInTheDocument();
    expect(screen.getByText(/Coach 9, 2nd class, Closed/)).toBeInTheDocument();
    for (const s of ['A', 'B', 'C']) expect(screen.getByText(s)).toBeInTheDocument();
    expect(screen.queryByText(/Bikes|Wheelchair/)).not.toBeInTheDocument();
  });

  it('shows the board platform and warns when the train moved away from the planned track', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(formation), { status: 200 }));
    renderApp(<CoachOrder event={event} stationId="ch:1:sloid:7000" platform="5" />);
    expect(await screen.findByText('Platform 5')).toBeInTheDocument();
    expect(screen.getByText(/now stops at platform 5: the sectors shown are for platform 2/)).toBeInTheDocument();
  });

  it('treats 2 and 2AB as the same platform', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(formation), { status: 200 }));
    renderApp(<CoachOrder event={event} stationId="ch:1:sloid:7000" platform="2AB" />);
    expect(await screen.findByText('Platform 2AB')).toBeInTheDocument();
    expect(screen.queryByText(/now stops at platform/)).not.toBeInTheDocument();
  });

  it('says so when the train has no coach order', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: 'No coach order for this train' }), { status: 404 }));
    renderApp(<CoachOrder event={event} stationId="ch:1:sloid:7000" />, { lang: 'fr' });
    expect(await screen.findByText('Aucune composition disponible pour ce train.')).toBeInTheDocument();
  });
});
