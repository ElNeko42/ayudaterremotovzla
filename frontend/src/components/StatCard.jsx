export default function StatCard({ icon, label, value, color = 'text-gray-800', bg = 'bg-white' }) {
  return (
    <div className={`${bg} rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4`}>
      <div className="text-3xl">{icon}</div>
      <div>
        <div className={`text-2xl font-bold ${color}`}>{value ?? '—'}</div>
        <div className="text-sm text-gray-500">{label}</div>
      </div>
    </div>
  );
}
