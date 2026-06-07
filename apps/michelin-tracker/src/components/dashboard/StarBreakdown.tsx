interface StarBreakdownProps {
  byStars: Record<number, number>;
  total: number;
}

const STAR_COLORS = ["", "text-yellow-500", "text-orange-500", "text-red-600"];
const STAR_BG = ["", "bg-yellow-50 border-yellow-200", "bg-orange-50 border-orange-200", "bg-red-50 border-red-200"];

export function StarBreakdown({ byStars, total }: StarBreakdownProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <p className="text-sm text-gray-500 font-medium mb-3">By Star Level</p>
      <div className="flex flex-col gap-2">
        {[1, 2, 3].map((s) => {
          const count = byStars[s] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={s}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className={`font-semibold ${STAR_COLORS[s]}`}>
                  {"★".repeat(s)}
                </span>
                <span className="text-gray-600">{count}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    s === 1 ? "bg-yellow-400" : s === 2 ? "bg-orange-400" : "bg-red-500"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
