import { Link } from 'react-router-dom';

export default function Voluntarios() {
  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="text-5xl mb-3">🤝</div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">¿Quieres ayudar?</h1>
        <p className="text-gray-500 text-sm">Tu presencia vale más que cualquier formulario. Ve directamente a los puntos de ayuda.</p>
      </div>

      <div className="space-y-4 mb-8">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">📦</span>
            <div>
              <div className="font-semibold text-green-800 mb-1">Centros de distribución</div>
              <p className="text-green-700 text-sm mb-2">Acércate a cualquier centro activo. Siempre se necesitan manos para organizar donaciones, cocinar, repartir agua y atender a las personas.</p>
              <Link to="/centros" className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">
                Ver centros →
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🗺️</span>
            <div>
              <div className="font-semibold text-red-800 mb-1">Mapa de emergencias</div>
              <p className="text-red-700 text-sm mb-2">Consulta el mapa en tiempo real para ver dónde se necesita ayuda urgente en tu zona.</p>
              <Link to="/mapa" className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700">
                Abrir mapa →
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🏚️</span>
            <div>
              <div className="font-semibold text-blue-800 mb-1">Reporta edificios dañados</div>
              <p className="text-blue-700 text-sm mb-2">Si conoces el estado de alguna edificación, repórtala para que los equipos de rescate tengan información actualizada.</p>
              <Link to="/edificios" className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
                Reportar edificio →
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🙏</span>
            <div>
              <div className="font-semibold text-yellow-800 mb-1">Registra solicitudes de otros</div>
              <p className="text-yellow-700 text-sm mb-2">Si encuentras personas que necesitan ayuda y no tienen acceso a internet, puedes registrar su solicitud en su nombre.</p>
              <Link to="/solicitar" className="inline-block bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-yellow-600">
                Registrar solicitud →
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 text-center">
        <p className="text-gray-600 text-sm">
          <strong>¿Tienes vehículo, medicamentos o recursos?</strong><br />
          Acércate directamente a los centros de distribución más cercanos o contacta con las autoridades de protección civil.
        </p>
      </div>
    </div>
  );
}
