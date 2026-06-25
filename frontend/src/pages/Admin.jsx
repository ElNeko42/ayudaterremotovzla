import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import Badge from '../components/Badge';

const TABS = ['solicitudes', 'edificios', 'voluntarios', 'noticias'];
const tabLabel = { solicitudes: '📋 Solicitudes', edificios: '🏚️ Edificios', voluntarios: '🤝 Voluntarios', noticias: '📢 Noticias' };

export default function Admin() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('solicitudes');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [noticia, setNoticia] = useState({ titulo: '', contenido: '', tipo: 'informacion' });

  useEffect(() => {
    if (!isAdmin) { navigate('/login'); return; }
    loadData(tab);
  }, [tab, isAdmin]);

  async function loadData(t) {
    setLoading(true);
    try {
      if (t === 'solicitudes') { const r = await api.get('/solicitudes?limit=100'); setData(r.data.solicitudes); }
      else if (t === 'edificios') { const r = await api.get('/edificios'); setData(r.data); }
      else if (t === 'voluntarios') { const r = await api.get('/voluntarios'); setData(r.data); }
      else if (t === 'noticias') { const r = await api.get('/actualizaciones'); setData(r.data); }
    } catch { setData([]); }
    finally { setLoading(false); }
  }

  async function updateSolicitud(id, estado) {
    await api.patch(`/solicitudes/${id}`, { estado });
    loadData('solicitudes');
  }

  async function updateEdificio(id, estado, verificado) {
    await api.patch(`/edificios/${id}`, { estado, verificado });
    loadData('edificios');
  }

  async function updateVoluntario(id, estado) {
    await api.patch(`/voluntarios/${id}`, { estado });
    loadData('voluntarios');
  }

  async function publishNoticia(e) {
    e.preventDefault();
    await api.post('/actualizaciones', noticia);
    setNoticia({ titulo: '', contenido: '', tipo: 'informacion' });
    loadData('noticias');
  }

  async function deleteNoticia(id) {
    await api.delete(`/actualizaciones/${id}`);
    loadData('noticias');
  }

  if (!isAdmin) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold text-gray-800">Panel Admin</h1>
        <span className="text-xs text-gray-500">👤 {user?.nombre}</span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${tab === t ? 'bg-red-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}>
            {tabLabel[t]}
          </button>
        ))}
      </div>

      {loading && <div className="text-center py-8 text-gray-400 text-sm">Cargando...</div>}

      {/* Solicitudes */}
      {!loading && tab === 'solicitudes' && (
        <div className="space-y-3">
          {data.length === 0 && <div className="text-center text-gray-500 text-sm py-10">No hay solicitudes.</div>}
          {data.map(s => (
            <div key={s.id} className={`bg-white rounded-xl border p-4 ${s.prioridad === 'critica' ? 'border-red-300' : 'border-gray-100'} shadow-sm`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-medium text-gray-800 text-sm">{s.nombre_solicitante}</div>
                  <div className="text-xs text-gray-500">{s.telefono && `📞 ${s.telefono} · `}📍 {s.direccion}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge value={s.prioridad} />
                  <Badge value={s.estado} />
                </div>
              </div>
              <div className="text-xs text-gray-600 mb-3"><span className="font-medium">{s.tipo.toUpperCase()}:</span> {s.descripcion}</div>
              <div className="flex gap-2 flex-wrap">
                {['pendiente', 'en_proceso', 'atendida', 'cancelada'].map(est => (
                  <button key={est} onClick={() => updateSolicitud(s.id, est)}
                    className={`px-2 py-1 text-xs rounded-lg border transition-colors ${s.estado === est ? 'bg-gray-700 text-white border-gray-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {est.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edificios */}
      {!loading && tab === 'edificios' && (
        <div className="space-y-3">
          {data.length === 0 && <div className="text-center text-gray-500 text-sm py-10">No hay edificios reportados.</div>}
          {data.map(e => (
            <div key={e.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-medium text-gray-800 text-sm">{e.nombre} <span className="font-normal text-gray-500">({e.tipo})</span></div>
                  <div className="text-xs text-gray-500">📍 {e.direccion}</div>
                  {e.personas_atrapadas > 0 && <div className="text-xs text-red-600 font-bold">🚨 {e.personas_atrapadas} personas atrapadas</div>}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge value={e.estado} />
                  {e.verificado && <span className="text-xs text-green-600">✓ Verificado</span>}
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {['habitable', 'dañado_leve', 'dañado_grave', 'derrumbado', 'en_evaluacion'].map(est => (
                  <button key={est} onClick={() => updateEdificio(e.id, est, e.verificado)}
                    className={`px-2 py-1 text-xs rounded-lg border transition-colors ${e.estado === est ? 'bg-gray-700 text-white border-gray-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {est.replace(/_/g, ' ')}
                  </button>
                ))}
                <button onClick={() => updateEdificio(e.id, e.estado, !e.verificado)}
                  className={`px-2 py-1 text-xs rounded-lg border transition-colors ${e.verificado ? 'bg-green-600 text-white border-green-600' : 'bg-white border-green-300 text-green-700'}`}>
                  {e.verificado ? '✓ Verificado' : '○ Verificar'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Voluntarios */}
      {!loading && tab === 'voluntarios' && (
        <div className="space-y-3">
          {data.length === 0 && <div className="text-center text-gray-500 text-sm py-10">No hay voluntarios.</div>}
          {data.map(v => (
            <div key={v.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-medium text-gray-800 text-sm">{v.nombre}</div>
                  <div className="text-xs text-gray-500">📞 {v.telefono}{v.email ? ` · ${v.email}` : ''}</div>
                  {v.habilidades?.length > 0 && <div className="text-xs text-gray-500 mt-0.5">🛠️ {v.habilidades.join(', ')}</div>}
                  {v.tiene_vehiculo && <div className="text-xs text-blue-600">🚗 Tiene vehículo</div>}
                </div>
                <Badge value={v.estado} />
              </div>
              <div className="flex gap-2">
                {['disponible', 'asignado', 'inactivo'].map(est => (
                  <button key={est} onClick={() => updateVoluntario(v.id, est)}
                    className={`px-2 py-1 text-xs rounded-lg border transition-colors ${v.estado === est ? 'bg-gray-700 text-white border-gray-700' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                    {est}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Noticias */}
      {!loading && tab === 'noticias' && (
        <div>
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4">
            <h2 className="font-medium text-gray-800 text-sm mb-3">Publicar actualización</h2>
            <form onSubmit={publishNoticia} className="space-y-3">
              <select value={noticia.tipo} onChange={e => setNoticia(n => ({ ...n, tipo: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm">
                <option value="informacion">ℹ️ Información</option>
                <option value="alerta">⚠️ Alerta</option>
                <option value="urgente">🚨 Urgente</option>
                <option value="logro">✅ Logro</option>
              </select>
              <input required placeholder="Título" value={noticia.titulo} onChange={e => setNoticia(n => ({ ...n, titulo: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm" />
              <textarea required rows={3} placeholder="Contenido..." value={noticia.contenido} onChange={e => setNoticia(n => ({ ...n, contenido: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm resize-none" />
              <button type="submit" className="bg-red-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-red-700">Publicar</button>
            </form>
          </div>

          <div className="space-y-3">
            {data.map(n => (
              <div key={n.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-gray-400 mb-0.5">{n.tipo.toUpperCase()} · {new Date(n.creado_en).toLocaleDateString('es-VE')}</div>
                  <div className="font-medium text-gray-800 text-sm">{n.titulo}</div>
                  <div className="text-xs text-gray-500 mt-0.5">{n.contenido}</div>
                </div>
                <button onClick={() => deleteNoticia(n.id)} className="text-red-400 hover:text-red-600 text-sm shrink-0">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
