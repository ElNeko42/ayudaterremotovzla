const colors = {
  critica: 'bg-red-100 text-red-800',
  alta: 'bg-orange-100 text-orange-800',
  media: 'bg-yellow-100 text-yellow-800',
  baja: 'bg-green-100 text-green-800',
  pendiente: 'bg-yellow-100 text-yellow-800',
  en_proceso: 'bg-blue-100 text-blue-800',
  atendida: 'bg-green-100 text-green-800',
  cancelada: 'bg-gray-100 text-gray-600',
  derrumbado: 'bg-red-100 text-red-800',
  dañado_grave: 'bg-orange-100 text-orange-800',
  dañado_leve: 'bg-yellow-100 text-yellow-800',
  en_evaluacion: 'bg-blue-100 text-blue-800',
  habitable: 'bg-green-100 text-green-800',
  disponible: 'bg-green-100 text-green-800',
  asignado: 'bg-blue-100 text-blue-800',
  inactivo: 'bg-gray-100 text-gray-600',
  alerta: 'bg-red-100 text-red-800',
  urgente: 'bg-red-100 text-red-800',
  informacion: 'bg-blue-100 text-blue-800',
  logro: 'bg-green-100 text-green-800',
};

const labels = {
  critica: 'CRÍTICA', alta: 'Alta', media: 'Media', baja: 'Baja',
  pendiente: 'Pendiente', en_proceso: 'En proceso', atendida: 'Atendida', cancelada: 'Cancelada',
  derrumbado: 'DERRUMBADO', dañado_grave: 'Daño grave', dañado_leve: 'Daño leve',
  en_evaluacion: 'Evaluando', habitable: 'Habitable',
  disponible: 'Disponible', asignado: 'Asignado', inactivo: 'Inactivo',
  alerta: 'ALERTA', urgente: 'URGENTE', informacion: 'Info', logro: 'Logro',
};

export default function Badge({ value }) {
  const cls = colors[value] || 'bg-gray-100 text-gray-600';
  return (
    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${cls}`}>
      {labels[value] || value}
    </span>
  );
}
