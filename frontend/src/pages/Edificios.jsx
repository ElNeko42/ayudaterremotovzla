import { useState, useEffect } from 'react';
import api from '../api';
import Badge from '../components/Badge';

const estadoIcon = {
  derrumbado: '🏚️', dañado_grave: '⚠️', dañado_leve: '🔶', en_evaluacion: '🔍', habitable: '✅'
};
const tipoIcon = {
  residencial: '🏠', comercial: '🏪', hospital: '🏥', escuela: '🏫', oficina: '🏢', otro: '🏗️'
};

export default function Edificios() {
  const [edificios, setEdificios] = useState([]);
  const [stats, setStats] = useState(null);
  const [zonas, setZonas] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nombre: '', tipo: 'residencial', direccion: '', zona_id: '', estado: 'en_evaluacion', personas_atrapadas: 0, descripcion: '', reportado_por: '' });
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/edificios'), api.get('/edificios/stats/resumen'), api.get('/zonas')])
      .then(([e, s, z]) => { setEdificios(e.data); setStats(s.data); setZonas(z.data); });
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/edificios', form);
      setEnviado(true);
      setTimeout(() => { setShowForm(false); setEnviado(false); api.get('/edificios').then(r => setEdificios(r.data)); }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al reportar');
    }
  }

  const filtered = filtro ? edificios.filter(e => e.estado === filtro) : edificios;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Estado de Edificios</h1>
        <button onClick={() => setShowForm(true)} className="bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-700">
          + Reportar
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          {[
            ['🏚️', 'Derrumbados', stats.derrumbados, 'text-red-600'],
            ['⚠️', 'Daño grave', stats.dañados_grave, 'text-orange-600'],
            ['🔶', 'Daño leve', stats.dañados_leve, 'text-yellow-600'],
            ['🚨', 'Personas atrapadas', stats.total_atrapadas || 0, 'text-red-700'],
          ].map(([icon, label, val, color]) => (
            <div key={label} className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
              <div className="text-xl mb-0.5">{icon}</div>
              <div className={`text-xl font-bold ${color}`}>{val}</div>
              <div className="text-xs text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filtro */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {[['', 'Todos'], ['derrumbado', '🏚️ Derrumbados'], ['dañado_grave', '⚠️ Grave'], ['dañado_leve', '🔶 Leve'], ['en_evaluacion', '🔍 Evaluando'], ['habitable', '✅ Habitable']].map(([v, l]) => (
          <button key={v} onClick={() => setFiltro(v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${filtro === v ? 'bg-red-600 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {filtered.length === 0 && <div className="text-center text-gray-500 text-sm py-10">No hay edificios registrados{filtro ? ' con este filtro' : ''}.</div>}
        {filtered.map(e => (
          <div key={e.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span>{tipoIcon[e.tipo] || '🏗️'}</span>
                  <span className="font-semibold text-gray-800">{e.nombre}</span>
                  {e.verificado && <span className="text-xs text-green-600 font-medium">✓ Verificado</span>}
                </div>
                <div className="text-xs text-gray-500 mb-2">📍 {e.direccion}{e.zona_nombre ? ` — ${e.zona_nombre}` : ''}</div>
                {e.descripcion && <div className="text-xs text-gray-600 mb-2">{e.descripcion}</div>}
                <div className="flex flex-wrap gap-2 items-center">
                  <Badge value={e.estado} />
                  {e.personas_atrapadas > 0 && (
                    <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                      🚨 {e.personas_atrapadas} atrapada{e.personas_atrapadas !== 1 ? 's' : ''}
                    </span>
                  )}
                  {e.personas_evacuadas > 0 && (
                    <span className="text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                      ✅ {e.personas_evacuadas} evacuada{e.personas_evacuadas !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-3xl">{estadoIcon[e.estado] || '🏗️'}</span>
            </div>
            <div className="text-xs text-gray-400 mt-2">
              Reportado: {new Date(e.creado_en).toLocaleDateString('es-VE')}
              {e.reportado_por && ` por ${e.reportado_por}`}
            </div>
          </div>
        ))}
      </div>

      {/* Modal reportar */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-gray-800">Reportar Edificio</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">&times;</button>
            </div>
            {enviado ? (
              <div className="text-center py-6">
                <div className="text-4xl mb-2">✅</div>
                <p className="text-green-700 font-medium">¡Edificio reportado! Gracias.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <input required placeholder="Nombre del edificio *" value={form.nombre} onChange={e => set('nombre', e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={form.tipo} onChange={e => set('tipo', e.target.value)}
                    className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
                    {[['residencial', '🏠 Residencial'], ['comercial', '🏪 Comercial'], ['hospital', '🏥 Hospital'], ['escuela', '🏫 Escuela'], ['oficina', '🏢 Oficina'], ['otro', '🏗️ Otro']].map(([v, l]) =>
                      <option key={v} value={v}>{l}</option>)}
                  </select>
                  <select value={form.estado} onChange={e => set('estado', e.target.value)}
                    className="border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
                    {[['en_evaluacion', '🔍 Evaluando'], ['habitable', '✅ Habitable'], ['dañado_leve', '🔶 Daño leve'], ['dañado_grave', '⚠️ Daño grave'], ['derrumbado', '🏚️ Derrumbado']].map(([v, l]) =>
                      <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <input required placeholder="Dirección *" value={form.direccion} onChange={e => set('direccion', e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
                <select value={form.zona_id} onChange={e => set('zona_id', e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
                  <option value="">Zona (opcional)</option>
                  {zonas.map(z => <option key={z.id} value={z.id}>{z.nombre}</option>)}
                </select>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Personas atrapadas</label>
                  <input type="number" min={0} value={form.personas_atrapadas} onChange={e => set('personas_atrapadas', parseInt(e.target.value) || 0)}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
                </div>
                <textarea rows={2} placeholder="Descripción adicional..." value={form.descripcion} onChange={e => set('descripcion', e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none" />
                <input placeholder="Tu nombre (opcional)" value={form.reportado_por} onChange={e => set('reportado_por', e.target.value)}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
                {error && <div className="text-red-600 text-xs bg-red-50 border border-red-200 rounded-xl px-3 py-2">{error}</div>}
                <button type="submit" className="w-full bg-red-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-red-700">Reportar Edificio</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
