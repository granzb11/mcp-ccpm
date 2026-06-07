import { PAIRING_LABELS } from "@/lib/types";

interface PairingBreakdownProps {
  byPairing: Record<string, number>;
  total: number;
}

const COLORS: Record<string, string> = {
  WINE_PAIRING: "bg-purple-500",
  RESERVED_WINE_PAIRING: "bg-indigo-500",
  BEVERAGE_PAIRING: "bg-blue-500",
  NONE: "bg-gray-300",
};

export function PairingBreakdown({ byPairing, total }: PairingBreakdownProps) {
  const keys = ["WINE_PAIRING", "RESERVED_WINE_PAIRING", "BEVERAGE_PAIRING", "NONE"];
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <p className="text-sm text-gray-500 font-medium mb-3">Pairing Breakdown</p>
      <div className="flex flex-col gap-2">
        {keys.map((k) => {
          const count = byPairing[k] ?? 0;
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={k}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600">{PAIRING_LABELS[k]}</span>
                <span className="text-gray-500">{count}</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${COLORS[k]}`}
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
