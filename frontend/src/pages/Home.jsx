import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import StatCard from '../components/StatCard';
import Telefonos from '../components/Telefonos';
import GuiaRapida from '../components/GuiaRapida';
import { MapaWidget } from './Mapa';

export default function Home() {
  const [stats, setStats] = useState(null);
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/stats'), api.get('/actualizaciones')])
      .then(([s, n]) => { setStats(s.data); setNoticias(n.data.slice(0, 5)); })
      .finally(() => setLoading(false));
  }, []);

  const tipoIcon  = { alimentos: '🍞', medicamentos: '💊', rescate: '🆘', refugio: '🏕️', agua: '💧', ropa: '👕', herramientas: '🔧', otro: '📦' };
  const tipoLabel = { alimentos: 'Alimentos', medicamentos: 'Medicamentos', rescate: 'Rescate', refugio: 'Refugio', agua: 'Agua', ropa: 'Ropa', herramientas: 'Herramientas', otro: 'Otros' };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Hero */}
      <div className="bg-red-600 text-white rounded-2xl p-6 mb-5 text-center">
        <div className="text-4xl mb-2">🆘</div>
        <h1 className="text-2xl font-bold mb-1">Ayuda Terremoto Venezuela</h1>
        <p className="text-red-100 text-sm mb-4">Coordinación de ayuda humanitaria para los afectados</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/solicitar" className="bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded-xl text-sm hover:bg-yellow-300 transition-colors">
            🙏 Necesito Ayuda
          </Link>
          <Link to="/edificios" className="bg-white text-red-700 font-bold px-6 py-3 rounded-xl text-sm hover:bg-red-50 transition-colors">
            🏚️ Reportar Edificio
          </Link>
        </div>
      </div>

      {/* Stats */}
      {!loading && stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <StatCard icon="🆘" label="Solicitudes críticas"  value={stats.solicitudes?.criticas}   color="text-red-600" />
          <StatCard icon="📋" label="Pendientes"            value={stats.solicitudes?.pendientes}  color="text-orange-600" />
          <StatCard icon="🏚️" label="Edificios caídos"      value={stats.edificios?.derrumbados}   color="text-red-600" />
          <StatCard icon="✅" label="Atendidas"             value={stats.solicitudes?.atendidas}   color="text-green-600" />
        </div>
      )}

      {/* Acciones rápidas */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {[
          { to: '/solicitar', icon: '🍞', label: 'Pedir Alimentos',    color: 'bg-orange-50 border-orange-200' },
          { to: '/solicitar', icon: '💊', label: 'Medicamentos',       color: 'bg-blue-50 border-blue-200' },
          { to: '/solicitar', icon: '🆘', label: 'Rescate urgente',    color: 'bg-red-50 border-red-200' },
        ].map(({ to, icon, label, color }) => (
          <Link key={label} to={to} className={`${color} border rounded-xl p-3 text-center hover:shadow-md transition-shadow`}>
            <div className="text-3xl mb-1">{icon}</div>
            <div className="text-xs font-medium text-gray-700">{label}</div>
          </Link>
        ))}
      </div>

      {/* Mapa */}
      <div className="mb-5">
        <MapaWidget height={380} />
      </div>

      {/* Teléfonos de emergencia */}
      <Telefonos />

      {/* Guía rápida */}
      <GuiaRapida />

      {/* Estadísticas por tipo */}
      {stats?.solicitudes?.por_tipo?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-5">
          <h2 className="font-bold text-gray-800 mb-3">Solicitudes por tipo</h2>
          <div className="space-y-2">
            {stats.solicitudes.por_tipo.map(t => (
              <div key={t.tipo} className="flex items-center gap-2">
                <span className="text-lg">{tipoIcon[t.tipo] || '📦'}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-0.5">
                    <span>{tipoLabel[t.tipo] || t.tipo}</span>
                    <span className="font-medium">{t.cantidad}</span>
                  </div>
                  <div className="bg-gray-100 rounded-full h-1.5">
                    <div className="bg-red-500 h-1.5 rounded-full"
                      style={{ width: `${Math.min(100, (t.cantidad / Math.max(...stats.solicitudes.por_tipo.map(x => x.cantidad))) * 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Noticias */}
      {noticias.length > 0 && (
        <div className="mb-5">
          <h2 className="font-bold text-gray-800 mb-3">Últimas actualizaciones</h2>
          <div className="space-y-3">
            {noticias.map(n => (
              <div key={n.id} className={`rounded-xl p-4 border ${n.tipo === 'alerta' || n.tipo === 'urgente' ? 'bg-red-50 border-red-200' : n.tipo === 'logro' ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'}`}>
                <div className="flex items-start gap-2">
                  <span className="text-xl">{n.tipo === 'alerta' || n.tipo === 'urgente' ? '⚠️' : n.tipo === 'logro' ? '✅' : 'ℹ️'}</span>
                  <div>
                    <div className="font-semibold text-gray-800 text-sm">{n.titulo}</div>
                    <div className="text-gray-600 text-sm mt-0.5">{n.contenido}</div>
                    <div className="text-xs text-gray-400 mt-1">{new Date(n.creado_en).toLocaleDateString('es-VE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
