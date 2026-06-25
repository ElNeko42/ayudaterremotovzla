import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';
import Badge from '../components/Badge';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeIcon = (color, emoji) => L.divIcon({
  className: '',
  html: `<div style="background:${color};width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;box-shadow:0 2px 6px rgba(0,0,0,0.4);border:2px solid white">${emoji}</div>`,
  iconSize: [36, 36], iconAnchor: [18, 36], popupAnchor: [0, -36],
});

const tipoIconos = {
  rescate:      makeIcon('#dc2626', '🆘'),
  alimentos:    makeIcon('#f59e0b', '🍞'),
  medicamentos: makeIcon('#3b82f6', '💊'),
  refugio:      makeIcon('#8b5cf6', '🏕️'),
  agua:         makeIcon('#06b6d4', '💧'),
  ropa:         makeIcon('#ec4899', '👕'),
  herramientas: makeIcon('#78716c', '🔧'),
  otro:         makeIcon('#6b7280', '📦'),
};

const edificioIconos = {
  derrumbado:    makeIcon('#7f1d1d', '🏚️'),
  dañado_grave:  makeIcon('#ea580c', '⚠️'),
  dañado_leve:   makeIcon('#ca8a04', '🔶'),
  en_evaluacion: makeIcon('#2563eb', '🔍'),
  habitable:     makeIcon('#16a34a', '✅'),
};

const leyenda = [
  { color: '#dc2626', emoji: '🆘', label: 'Rescate urgente' },
  { color: '#f59e0b', emoji: '🍞', label: 'Alimentos' },
  { color: '#3b82f6', emoji: '💊', label: 'Medicamentos' },
  { color: '#8b5cf6', emoji: '🏕️', label: 'Refugio' },
  { color: '#7f1d1d', emoji: '🏚️', label: 'Derrumbado' },
  { color: '#ea580c', emoji: '⚠️', label: 'Daño grave' },
];

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points.map(p => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 14 });
    }
  }, [points]);
  return null;
}

export function MapaWidget({ height = 400 }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [edificios,   setEdificios]   = useState([]);
  const [filtro,      setFiltro]      = useState('todo');
  const [showLeyenda, setShowLeyenda] = useState(false);
  const [cargado,     setCargado]     = useState(false);

  useEffect(() => {
    Promise.all([api.get('/solicitudes/publico/mapa'), api.get('/edificios')])
      .then(([s, e]) => {
        setSolicitudes((s.data || []).filter(x => x.lat && x.lng));
        setEdificios((e.data || []).filter(x => x.lat && x.lng));
      })
      .catch(() => {})
      .finally(() => setCargado(true));
  }, []);

  const sols = solicitudes;
  const edifs = edificios;

  const allPoints = [
    ...sols.map(s => ({ lat: +s.lat, lng: +s.lng })),
    ...edifs.map(e => ({ lat: +e.lat, lng: +e.lng })),
  ].filter(p => !isNaN(p.lat));

  const mostrarS = filtro === 'todo' || filtro === 'solicitudes';
  const mostrarE = filtro === 'todo' || filtro === 'edificios';

  return (
    <div className="rounded-xl overflow-hidden border border-gray-200 shadow-sm">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-100 px-3 py-2 flex items-center gap-2 flex-wrap">
        <span className="font-semibold text-gray-800 text-xs">Mapa en tiempo real</span>
        {[['todo','Todo'],['solicitudes','🆘 Ayuda'],['edificios','🏚️ Edificios']].map(([v,l]) => (
          <button key={v} onClick={() => setFiltro(v)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${filtro === v ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
            {l}
          </button>
        ))}
        <button onClick={() => setShowLeyenda(!showLeyenda)}
          className="ml-auto text-xs text-gray-500 hover:text-gray-700">
          {showLeyenda ? '✕ leyenda' : '🗒️ leyenda'}
        </button>
      </div>

      {/* Leyenda */}
      {showLeyenda && (
        <div className="bg-gray-50 border-b border-gray-100 px-3 py-2">
          <div className="flex flex-wrap gap-3">
            {leyenda.map(l => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full flex items-center justify-center text-xs shrink-0" style={{ background: l.color }}>{l.emoji}</div>
                <span className="text-xs text-gray-600">{l.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Map */}
      <div style={{ height }}>
        <MapContainer center={[10.4806, -66.9036]} zoom={11} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {allPoints.length > 0 && <FitBounds points={allPoints} />}

          {mostrarS && sols.map(s => (
            <Marker key={s.id} position={[+s.lat, +s.lng]} icon={tipoIconos[s.tipo] || tipoIconos.otro}>
              <Popup>
                <div className="text-sm min-w-[160px]">
                  <div className="font-bold mb-1">{s.nombre_solicitante || 'Solicitante'}</div>
                  <div className="text-xs text-gray-500 mb-1 capitalize">{s.tipo}</div>
                  <div className="text-xs text-gray-600 mb-2">{s.descripcion}</div>
                  <div className="flex gap-1 flex-wrap mb-2"><Badge value={s.prioridad} /><Badge value={s.estado} /></div>
                  {s.telefono && (
                    <a href={`tel:${s.telefono}`}
                      className="block text-center bg-green-600 text-white text-xs font-semibold rounded-lg py-1.5 hover:bg-green-700">
                      📞 Contactar
                    </a>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}

          {mostrarE && edifs.map(e => (
            <Marker key={e.id} position={[+e.lat, +e.lng]} icon={edificioIconos[e.estado] || edificioIconos.en_evaluacion}>
              <Popup>
                <div className="text-sm min-w-[160px]">
                  <div className="font-bold mb-1">{e.nombre}</div>
                  <div className="text-xs text-gray-500 mb-1">📍 {e.direccion}</div>
                  {e.personas_atrapadas > 0 && <div className="text-xs text-red-600 font-bold mb-1">🚨 {e.personas_atrapadas} atrapadas</div>}
                  <Badge value={e.estado} />
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-100 px-3 py-1.5 flex gap-3 text-xs text-gray-400">
        <span>🆘 {sols.length} solicitudes</span>
        <span>🏚️ {edifs.length} edificios</span>
        {cargado && !sols.length && !edifs.length && (
          <span className="text-gray-400 ml-1">Aún no hay registros con ubicación</span>
        )}
      </div>
    </div>
  );
}

export default function Mapa() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-4">
      <h1 className="text-xl font-bold text-gray-800 mb-3">Mapa de emergencia</h1>
      <MapaWidget height={600} />
    </div>
  );
}
