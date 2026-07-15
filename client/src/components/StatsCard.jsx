export default function StatsCard({ title, value, icon, color = 'indigo', delay = 0 }) {
  const accent = {
    indigo: 'text-indigo-400 bg-indigo-500/10',
    green: 'text-emerald-400 bg-emerald-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
    red: 'text-red-400 bg-red-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
  };

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-semibold text-white mt-1.5 tabular-nums">{value}</p>
        </div>
        <div className={`w-9 h-9 rounded-md flex items-center justify-center text-lg ${accent[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
