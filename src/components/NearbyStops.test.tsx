import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../test/render';
import NearbyStops, { LocateButton, useNearbyStops } from './NearbyStops';

const Harness = () => {
  const nearby = useNearbyStops();
  return (
    <>
      <LocateButton nearby={nearby} />
      <NearbyStops nearby={nearby} />
    </>
  );
};

const position = { coords: { latitude: 46.9488, longitude: 7.4391 } } as GeolocationPosition;

describe('<NearbyStops>', () => {
  const fetchMock = vi.fn();
  const getCurrentPosition = vi.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    getCurrentPosition.mockReset();
    vi.stubGlobal('fetch', fetchMock);
    Object.defineProperty(navigator, 'geolocation', { value: { getCurrentPosition }, configurable: true });
  });

  it('lists the closest stops with their distance, linking to departures', async () => {
    getCurrentPosition.mockImplementation((ok: PositionCallback) => ok(position));
    const stops = [
      { id: 'ch:1:sloid:7000', name: 'Bern', coordinates: { latitude: 0, longitude: 0 }, modes: ['rail'], distance: 4 },
      { id: 'ch:1:sloid:76646', name: 'Bern, Bahnhof', coordinates: { latitude: 0, longitude: 0 }, modes: ['tram', 'bus'], distance: 1234 },
    ];
    fetchMock.mockResolvedValue(new Response(JSON.stringify(stops), { status: 200 }));
    renderApp(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));

    const link = await screen.findByRole('link', { name: /Bern, Bahnhof/ });
    expect(link).toHaveTextContent('1.2 km');
    expect(link.getAttribute('href')).toContain('stop=ch%3A1%3Asloid%3A76646');
    expect(screen.getAllByRole('link')[0]).toHaveTextContent(/Bern10 m/);
  });

  it('explains a denied permission', async () => {
    getCurrentPosition.mockImplementation((_: PositionCallback, fail: PositionErrorCallback) => fail({ code: 1 } as GeolocationPositionError));
    renderApp(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Location access was denied');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('explains positions outside Switzerland', async () => {
    getCurrentPosition.mockImplementation((ok: PositionCallback) => ok(position));
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: ['lat must not be greater than 48'] }), { status: 400 }));
    renderApp(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Use my location' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('only work in Switzerland');
  });
});
