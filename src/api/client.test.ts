import { ApiError, fetchStationboard, searchStations } from './client';

describe('api client', () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  it('sends only contract fields for the stationboard', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ events: [] }), { status: 200 }));
    const query = { stop: '8507000', type: 'departure' as const, limit: 10, name: 'Bern' };
    await fetchStationboard(query);
    const url = new URL(fetchMock.mock.calls[0][0] as string, 'http://x');
    expect(url.pathname).toBe('/api/v1/stationboard');
    expect(Object.fromEntries(url.searchParams)).toEqual({ stop: '8507000', type: 'departure', limit: '10' });
  });

  it('surfaces API validation messages', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: ['q must be longer'] }), { status: 400 }));
    await expect(searchStations('a')).rejects.toEqual(new ApiError(400, 'q must be longer'));
  });
});
