import { useEffect, useRef } from 'react';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Bundlers break Leaflet's default icon path detection; point it at the bundled assets.
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const JAWG_TOKEN = import.meta.env.VITE_JAWG_TOKEN as string | undefined;

const tileLayer = () =>
  JAWG_TOKEN
    ? L.tileLayer(`https://tile.jawg.io/jawg-streets/{z}/{x}/{y}{r}.png?access-token=${JAWG_TOKEN}`, {
        attribution:
          '<a href="https://jawg.io" target="_blank">&copy; <b>Jawg</b>Maps</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 22,
      })
    : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      });

interface MapProps {
  position: [number, number];
  stationName: string;
  height?: string;
}

const Map = ({ position, stationName, height = '30vh' }: MapProps) => {
  const container = useRef<HTMLDivElement>(null);
  const [lat, lon] = position;
  const label = stationName.split('|')[0].trim();

  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current, { center: [lat, lon], zoom: 15, zoomControl: false, layers: [tileLayer()] });
    const popup = document.createElement('b');
    popup.textContent = label; // textContent: no HTML injection from station names
    L.marker([lat, lon]).addTo(map).bindPopup(popup);
    return () => {
      map.remove();
    };
  }, [lat, lon, label]);

  return (
    <div className="relative">
      <div ref={container} className="w-full overflow-hidden rounded-b-[2em] z-0" style={{ height }} />
      <div className="absolute z-[500] bottom-5 md:bottom-3 left-5 font-display text-4xl md:text-6xl font-bold text-black pointer-events-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">
        {stationName}
      </div>
    </div>
  );
};

export default Map;
