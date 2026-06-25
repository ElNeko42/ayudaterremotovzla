import { useState, useEffect } from 'react';
import api from '../api';
import LocationPicker from '../components/LocationPicker';

const CENTRO_DEFECTO = { lat: 10.4806, lng: -66.9036 }; // Caracas

const tipos = [
  { value: 'alimentos', label: '🍞 Alimentos', desc: 'Comida, agua, leche' },
  { value: 'medicamentos', label: '💊 Medicamentos', desc: 'Medicinas, primeros auxilios' },
  { value: 'rescate', label: '🆘 Rescate', desc: 'Personas atrapadas' },
  { value: 'refugio', label: '🏕️ Refugio', desc: 'Lugar para dormir' },
  { value: 'agua', label: '💧 Agua potable', desc: 'Agua limpia para beber' },
  { value: 'ropa', label: '👕 Ropa', desc: 'Ropa y abrigo' },
  { value: 'herramientas', label: '🔧 Herramientas', desc: 'Para remoción de escombros' },
  { value: 'otro', label: '📦 Otro', desc: 'Otro tipo de ayuda' },
];

export default function SolicitarAyuda() {
  const [zonas, setZonas] = useState([]);
  const [form, setForm] = useState({
    tipo: '', prioridad: 'media', nombre_solicitante: '', telefono: '',
    direccion: '', zona_id: '', descripcion: '', cantidad_personas: 1,
    lat: null, lng: null,
  });
  const [enviado, setEnviado] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mapaVisible, setMapaVisible] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');

  useEffect(() => {
    api.get('/zonas').then(r => setZonas(r.data)).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function geocodeDireccion(direccion) {
    const resp = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ve&q=${encodeURIComponent(direccion)}`
    );
    const data = await resp.json();
    return data.length > 0 ? { lat: data[0].lat, lng: data[0].lon } : null;
  }

  async function buscarEnMapa() {
    if (!form.direccion.trim()) { setGeoError('Escribe primero la dirección'); return; }
    setGeoError('');
    setGeoLoading(true);
    try {
      const found = await geocodeDireccion(form.direccion);
      if (found) {
        set('lat', found.lat);
        set('lng', found.lng);
      } else {
        setGeoError('No se encontró la dirección exacta. Ajusta el punto manualmente en el mapa.');
        setForm(f => ({ ...f, lat: f.lat || CENTRO_DEFECTO.lat, lng: f.lng || CENTRO_DEFECTO.lng }));
      }
    } catch {
      setGeoError('No se pudo buscar la dirección. Puedes marcar el punto manualmente en el mapa.');
      setForm(f => ({ ...f, lat: f.lat || CENTRO_DEFECTO.lat, lng: f.lng || CENTRO_DEFECTO.lng }));
    } finally {
      setGeoLoading(false);
      setMapaVisible(true);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.tipo) { setError('Selecciona el tipo de ayuda que necesitas'); return; }
    setError('');
    setLoading(true);
    try {
      let payload = form;
      if (!payload.lat) {
        const found = await geocodeDireccion(payload.direccion).catch(() => null);
        const coords = found || CENTRO_DEFECTO;
        payload = { ...payload, lat: coords.lat, lng: coords.lng };
      }
      const { data } = await api.post('/solicitudes', payload);
      setEnviado(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al enviar. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  }

  if (enviado) {
    return (
      <div className="max-w-lg mx-auto px-4 py-10 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-green-700 mb-2">¡Solicitud registrada!</h1>
        <p className="text-gray-600 mb-2">{enviado.mensaje}</p>
        <p className="text-sm text-gray-500 mb-6">ID: <code className="bg-gray-100 px-2 py-0.5 rounded">{enviado.solicitud?.id?.slice(0, 8)}...</code></p>
        <button onClick={() => { setEnviado(null); setMapaVisible(false); setGeoError(''); setForm({ tipo: '', prioridad: 'media', nombre_solicitante: '', telefono: '', direccion: '', zona_id: '', descripcion: '', cantidad_personas: 1, lat: null, lng: null }); }}
          className="bg-red-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-red-700">
          Nueva solicitud
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6">
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
        <div className="flex gap-2 items-start">
          <span className="text-xl">⚠️</span>
          <div>
            <div className="font-semibold text-red-800 text-sm">Emergencia de rescate</div>
            <div className="text-red-700 text-xs">Si hay vidas en peligro inmediato, llama al <strong>911</strong> o <strong>Protección Civil</strong> primero.</div>
          </div>
        </div>
      </div>

      <h1 className="text-xl font-bold text-gray-800 mb-4">Solicitar Ayuda</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tipo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">¿Qué necesitas? *</label>
          <div className="grid grid-cols-2 gap-2">
            {tipos.map(t => (
              <button type="button" key={t.value}
                onClick={() => set('tipo', t.value)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${form.tipo === t.value ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                <div className="font-medium text-sm">{t.label}</div>
                <div className="text-xs text-gray-500">{t.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Prioridad */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Urgencia *</label>
          <div className="flex gap-2">
            {[['critica', '🔴 Crítica'], ['alta', '🟠 Alta'], ['media', '🟡 Media'], ['baja', '🟢 Baja']].map(([v, l]) => (
              <button type="button" key={v} onClick={() => set('prioridad', v)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all ${form.prioridad === v ? 'bg-red-600 text-white border-red-600' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tu nombre *</label>
          <input type="text" required placeholder="Juan Pérez" value={form.nombre_solicitante}
            onChange={e => set('nombre_solicitante', e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
        </div>

        {/* Teléfono */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono de contacto</label>
          <input type="tel" placeholder="0412-0000000" value={form.telefono}
            onChange={e => set('telefono', e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
        </div>

        {/* Zona */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Zona / Sector</label>
          <select value={form.zona_id} onChange={e => set('zona_id', e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500">
            <option value="">Seleccionar zona</option>
            {zonas.map(z => <option key={z.id} value={z.id}>{z.nombre} - {z.estado}</option>)}
          </select>
        </div>

        {/* Dirección */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dirección *</label>
          <div className="flex gap-2">
            <input type="text" required placeholder="Calle, edificio, sector..." value={form.direccion}
              onChange={e => set('direccion', e.target.value)}
              className="flex-1 border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
            <button type="button" onClick={buscarEnMapa} disabled={geoLoading}
              className="shrink-0 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-medium px-3 rounded-xl border border-gray-300 disabled:opacity-50">
              {geoLoading ? '...' : '📍 Buscar en mapa'}
            </button>
          </div>

          {geoError && <div className="text-amber-700 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 mt-2">{geoError}</div>}

          {mapaVisible && (
            <div className="mt-2">
              <LocationPicker
                lat={form.lat ?? CENTRO_DEFECTO.lat}
                lng={form.lng ?? CENTRO_DEFECTO.lng}
                onChange={(lat, lng) => setForm(f => ({ ...f, lat, lng }))}
              />
              <p className="text-xs text-gray-500 mt-1">Arrastra el marcador 📍 o toca el mapa para ajustar el punto exacto.</p>
            </div>
          )}
        </div>

        {/* Personas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">¿Cuántas personas necesitan ayuda?</label>
          <input type="number" min={1} max={999} value={form.cantidad_personas}
            onChange={e => set('cantidad_personas', parseInt(e.target.value))}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500" />
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripción de lo que necesitas *</label>
          <textarea required rows={3} placeholder="Describe lo que necesitas con el mayor detalle posible..." value={form.descripcion}
            onChange={e => set('descripcion', e.target.value)}
            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-red-500 resize-none" />
        </div>

        {error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</div>}

        <button type="submit" disabled={loading}
          className="w-full bg-red-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-red-700 disabled:opacity-50 transition-colors">
          {loading ? 'Enviando...' : '🙏 Enviar Solicitud de Ayuda'}
        </button>
      </form>
    </div>
  );
}
