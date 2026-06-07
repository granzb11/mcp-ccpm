interface StatCardProps {
  label: string;
  value: string | number;
  accent?: string;
  sub?: string;
}

export function StatCard({ label, value, accent = "bg-white", sub }: StatCardProps) {
  return (
    <div className={`${accent} rounded-xl border border-gray-200 p-5 shadow-sm`}>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-3xl font-bold mt-1 text-gray-900">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
