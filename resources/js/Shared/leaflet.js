// Leaflet and its stylesheet, loaded only when a map is about to show:
// HubMap imports this file with import(), so Vite puts both in their own chunk
// and the first paint never waits for them.
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default L;
