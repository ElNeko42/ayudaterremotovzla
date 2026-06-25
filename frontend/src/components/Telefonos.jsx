import { useState } from 'react';

const datos = {
  'Emergencias (línea directa)': [
    { nombre: 'CANTV (desde fijo)', numeros: ['171'] },
    { nombre: 'Movilnet', numeros: ['*1'] },
    { nombre: 'Digitel', numeros: ['112'] },
    { nombre: 'Movistar', numeros: ['911'] },
  ],
  'Ambulancias': [
    { nombre: 'Aeroambulancia', numeros: ['(0212) 993.25.41', '(0212) 992.89.80', '(0212) 992.89.90', '(0212) 991.79.40'] },
    { nombre: 'Rescarven', numeros: ['(0212) 993.69.11', '(0212) 993.69.91', '(0212) 993.13.10', '(0212) 993.33.67'] },
    { nombre: 'Ambulancia Metropolitana', numeros: ['(0212) 545.45.45', '(0212) 545.46.55', '(0212) 577.92.09'] },
  ],
  'Bomberos por zona': [
    { nombre: 'Antímano', numeros: ['(0212) 472.20.54'] },
    { nombre: 'Catia la Mar', numeros: ['(0212) 351.99.66'] },
    { nombre: 'Chacao', numeros: ['(0212) 265.32.61'] },
    { nombre: 'del Este (Cafetal)', numeros: ['(0212) 987.43.34', '(0212) 985.50.60'] },
    { nombre: 'Sucre', numeros: ['(0212) 985.36.40'] },
    { nombre: 'El Cafetal', numeros: ['(0212) 985.36.40', '(0212) 985.29.77'] },
    { nombre: 'El Paraíso', numeros: ['(0212) 481.09.61'] },
    { nombre: 'El Valle', numeros: ['(0212) 672.01.75', '(0212) 672.06.36'] },
    { nombre: 'La Guaira', numeros: ['(0212) 332.76.20', '(0212) 331.04.45'] },
    { nombre: 'La Trinidad', numeros: ['(0212) 943.43.61'] },
    { nombre: 'La Urbina', numeros: ['(0212) 241.66.41'] },
    { nombre: 'Metropolitanos', numeros: ['(0212) 545.45.45'] },
    { nombre: 'Miranda', numeros: ['(0212) 235.69.67'] },
    { nombre: 'Plaza Venezuela', numeros: ['(0212) 793.00.39', '(0212) 793.64.57'] },
    { nombre: 'San Bernardino', numeros: ['(0212) 577.92.09'] },
  ],
};

function Tel({ num }) {
  const clean = num.replace(/[\s().]/g, '').replace(/^0/, '+58');
  return (
    <a href={`tel:${clean}`}
      className="inline-flex items-center gap-1 bg-white border border-red-200 text-red-600 px-2 py-1 rounded-lg text-xs font-medium hover:bg-red-50 active:bg-red-100 transition-colors">
      📞 {num}
    </a>
  );
}

export default function Telefonos() {
  const [open, setOpen] = useState(false);
  const [buscar, setBuscar] = useState('');

  const total = Object.values(datos).reduce((a, g) => a + g.reduce((b, s) => b + s.numeros.length, 0), 0);

  const filtered = buscar
    ? Object.fromEntries(
        Object.entries(datos).map(([cat, items]) => [
          cat,
          items.filter(s =>
            s.nombre.toLowerCase().includes(buscar.toLowerCase()) ||
            s.numeros.some(n => n.includes(buscar))
          ),
        ]).filter(([, items]) => items.length > 0)
      )
    : datos;

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden mb-4">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left">
        <div className="flex items-center gap-2">
          <span className="text-lg">📞</span>
          <span className="font-semibold text-gray-800 text-sm">Teléfonos de emergencia</span>
          <span className="bg-red-100 text-red-700 text-xs font-bold px-1.5 py-0.5 rounded-full">{total}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Caracas y Gran Caracas (0212)</span>
          <span className="text-gray-400 text-sm">{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 px-4 pb-4">
          <p className="text-xs text-gray-500 mt-2 mb-3">Toca para llamar directamente.</p>
          <input
            type="text"
            placeholder="🔍 Escribe tu zona o servicio..."
            value={buscar}
            onChange={e => setBuscar(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm mb-4 focus:outline-none focus:border-red-400"
          />

          <div className="space-y-4">
            {Object.entries(filtered).map(([cat, items]) => (
              <div key={cat}>
                <div className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">{cat}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {items.map(s => (
                    <div key={s.nombre} className="bg-gray-50 rounded-lg p-2">
                      <div className="text-xs font-medium text-gray-700 mb-1">{s.nombre}</div>
                      <div className="flex flex-wrap gap-1">
                        {s.numeros.map(n => <Tel key={n} num={n} />)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-yellow-700 bg-yellow-50 rounded-lg p-2 mt-4">
            💡 Comparte esta información. Si un número no responde, intenta con la línea general (171 / 911).
          </p>
        </div>
      )}
    </div>
  );
}
