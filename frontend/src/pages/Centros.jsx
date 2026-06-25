import { useState, useEffect } from 'react';
import api from '../api';

const tipoInfo = {
  alimentos: { icon: '🍞', color: 'bg-orange-50 border-orange-200' },
  medicamentos: { icon: '💊', color: 'bg-blue-50 border-blue-200' },
  refugio: { icon: '🏕️', color: 'bg-purple-50 border-purple-200' },
  general: { icon: '📦', color: 'bg-green-50 border-green-200' },
};

export default function Centros() {
  const [centros, setCentros] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/centros').then(r => setCentros(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20 text-gray-500">Cargando centros...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-800 mb-2">Centros de Distribución</h1>
      <p className="text-sm text-gray-500 mb-5">Puntos donde puedes recibir ayuda o llevar donaciones</p>

      {centros.length === 0 && (
        <div className="text-center text-gray-500 text-sm py-16 bg-gray-50 rounded-xl">
          <div className="text-4xl mb-2">📦</div>
          <p>No hay centros activos aún. Se están habilitando puntos de distribución.</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {centros.map(c => {
          const { icon, color } = tipoInfo[c.tipo] || tipoInfo.general;
          const ocupPct = c.capacidad ? Math.min(100, Math.round((c.ocupacion_actual / c.capacidad) * 100)) : null;
          return (
            <div key={c.id} className={`${color} border rounded-xl p-4`}>
              <div className="flex items-start gap-3">
                <span className="text-3xl">{icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">{c.nombre}</div>
                  <div className="text-xs text-gray-500 mb-2">📍 {c.direccion}{c.zona_nombre ? ` — ${c.zona_nombre}` : ''}</div>
                  {c.horario && <div className="text-xs text-gray-600 mb-1">🕐 {c.horario}</div>}
                  {c.telefono && <div className="text-xs text-gray-600 mb-1">📞 <a href={`tel:${c.telefono}`} className="underline">{c.telefono}</a></div>}
                  {c.responsable && <div className="text-xs text-gray-600 mb-2">👤 {c.responsable}</div>}

                  {ocupPct !== null && (
                    <div className="mb-2">
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-gray-500">Ocupación</span>
                        <span className={`font-medium ${ocupPct > 80 ? 'text-red-600' : 'text-gray-600'}`}>{ocupPct}%</span>
                      </div>
                      <div className="bg-white/60 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${ocupPct > 80 ? 'bg-red-400' : 'bg-green-400'}`} style={{ width: `${ocupPct}%` }} />
                      </div>
                    </div>
                  )}

                  {c.inventario?.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-1">Disponible:</div>
                      <div className="flex flex-wrap gap-1">
                        {c.inventario.map((item, i) => (
                          <span key={i} className="text-xs bg-white/70 px-2 py-0.5 rounded-full text-gray-700">
                            {item.articulo}{item.cantidad ? ` (${item.cantidad} ${item.unidad || ''})` : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <div className="font-semibold text-yellow-800 text-sm mb-1">📢 ¿Quieres donar?</div>
        <div className="text-yellow-700 text-xs">Si tienes alimentos, medicamentos, ropa u otros artículos para donar, acércate a cualquiera de estos centros o contáctanos para coordinar la entrega.</div>
      </div>
    </div>
  );
}
