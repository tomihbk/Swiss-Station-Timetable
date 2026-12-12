import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useDarkMode } from '../hooks/useDarkMode';
import { useI18n } from '../i18n';

// Jawg Maps public (browser) token, the one the app always used. Restrict its allowed
// domains in the Jawg Lab dashboard; override it per build with VITE_JAWG_TOKEN.
const JAWG_TOKEN =
  (import.meta.env.VITE_JAWG_TOKEN as string | undefined) || 'Xk3OXas5HH0aTyfgFcv5DGpny7rnhZDRN87fbWdAE61VCb6Ht5tqBAy4xrHkKECy';

const tileLayer = (style: 'jawg-streets' | 'jawg-dark') =>
  L.tileLayer(`https://tile.jawg.io/${style}/{z}/{x}/{y}{r}.png?access-token=${JAWG_TOKEN}`, {
    attribution:
      '<a href="https://jawg.io" target="_blank">&copy; <b>Jawg</b>Maps</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 22,
  });

/** Pulsing station pin, plain HTML so it needs no image assets. */
const pin = L.divIcon({
  className: '',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  html: '<span class="relative flex size-7 items-center justify-center"><span class="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-40"></span><span class="relative size-4 rounded-full border-[3px] border-white bg-red-600 shadow-md"></span></span>',
});

interface MapProps {
  position: [number, number];
  /** Station name for the pin's popup */
  label: string;
  /** Big title overlaid on the map */
  title: string;
  height?: string;
}

/** Station map with Jawg tiles that follow the light/dark theme. Static on phones so it never traps scrolling. */
const Map = ({ position, label, title, height = '30vh' }: MapProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [theme] = useDarkMode();
  const { t } = useI18n();
  const [lat, lon] = position;

  useEffect(() => {
    if (!container.current) return;
    const mobile = L.Browser.mobile;
    const map = L.map(container.current, {
      center: [lat, lon],
      zoom: 16,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
      dragging: !mobile,
      touchZoom: !mobile,
      doubleClickZoom: !mobile,
      keyboard: false,
      layers: [tileLayer(theme === 'dark' ? 'jawg-dark' : 'jawg-streets')],
    });
    L.control.attribution({ position: 'topright', prefix: false }).addTo(map);
    // keep the pin clear of the title in the bottom-left corner
    map.panBy([0, 40], { animate: false });
    const popup = document.createElement('b');
    popup.textContent = label; // textContent: no HTML injection from station names
    L.marker([lat, lon], { icon: pin, keyboard: false }).addTo(map).bindPopup(popup);
    return () => {
      map.remove();
    };
  }, [lat, lon, label, theme]);

  return (
    <div className="relative">
      <div
        ref={container}
        className="w-full overflow-hidden rounded-b-[2em] z-0"
        style={{ height }}
        role="img"
        aria-label={t('board.mapOf', { name: label })}
      />
      {/* Darkens the lower half so the title reads on any tiles */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 z-[400] rounded-b-[2em] bg-linear-to-t from-black/75 via-black/30 to-transparent" />
      <div className="absolute z-[500] bottom-5 md:bottom-3 left-5 right-5 font-display text-3xl md:text-6xl font-bold text-white pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
        {title}
      </div>
    </div>
  );
};

export default Map;
