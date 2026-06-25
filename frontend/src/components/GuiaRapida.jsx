const pasos = [
  {
    color: 'border-red-400 bg-red-50',
    iconBg: 'bg-red-500',
    emoji: '👥',
    titulo: 'REVISIÓN RÁPIDA DE LA COMUNIDAD',
    sub: 'Entre vecinos',
    items: [
      'Verifiquen si hay personas heridas.',
      'Revisen si alguien quedó atrapado.',
      'Confirmen que ningún niño esté separado de su familia.',
      'Revisen a adultos mayores y personas con discapacidad.',
    ],
  },
  {
    color: 'border-blue-400 bg-blue-50',
    iconBg: 'bg-blue-500',
    emoji: '💧',
    titulo: 'GUARDA AGUA Y LO ESENCIAL',
    sub: null,
    items: [
      'Guarda agua potable.',
      'Mantén cerca medicamentos.',
      'Ten listas linternas y artículos básicos.',
    ],
  },
  {
    color: 'border-orange-400 bg-orange-50',
    iconBg: 'bg-orange-500',
    emoji: '🆘',
    titulo: 'SI HAY PERSONAS ATRAPADAS',
    sub: null,
    items: [
      'Habla con la persona para mantenerla consciente y tranquila.',
      'No muevan grandes escombros sin evaluar antes los riesgos.',
      'Marca claramente el lugar para facilitar el trabajo de los rescatistas.',
    ],
  },
  {
    color: 'border-green-400 bg-green-50',
    iconBg: 'bg-green-500',
    emoji: '🤝',
    titulo: 'GRUPOS DE APOYO Y VIGILANCIA',
    sub: 'Las primeras horas son fundamentales',
    items: [
      'Mantengan comunicación entre vecinos.',
      'Ayuden a quienes sean más vulnerables.',
      'Definan un punto de encuentro seguro.',
    ],
  },
];

export default function GuiaRapida() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 mb-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-lg">🌐</span>
            <span className="font-bold text-gray-800 text-sm">Guía rápida para la comunidad</span>
          </div>
          <p className="text-xs text-gray-500">Acciones esenciales en las primeras horas. Compártelas con tus vecinos, familiares y grupos de chat.</p>
        </div>
        <span className="text-xs text-gray-400 shrink-0 ml-2">Fuente: Operación Todos con VZLA</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pasos.map(p => (
          <div key={p.titulo} className={`border-l-4 rounded-r-xl p-3 ${p.color}`}>
            <div className="flex items-center gap-2 mb-2">
              <div className={`${p.iconBg} w-7 h-7 rounded-full flex items-center justify-center text-sm`}>
                {p.emoji}
              </div>
              <div>
                <div className="text-xs font-bold text-gray-800">{p.titulo}</div>
                {p.sub && <div className="text-xs text-gray-500">{p.sub}</div>}
              </div>
            </div>
            <ul className="space-y-1">
              {p.items.map(item => (
                <li key={item} className="flex items-start gap-1.5 text-xs text-gray-700">
                  <span className="text-red-400 mt-0.5 shrink-0">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-3 bg-blue-50 rounded-lg px-3 py-2 flex items-center gap-2">
        <span className="text-blue-500">💬</span>
        <span className="text-xs text-blue-700">Comparte esta información. Las primeras horas son las más importantes para salvar vidas.</span>
      </div>
    </div>
  );
}
