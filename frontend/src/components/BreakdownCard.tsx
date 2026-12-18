import type { BreakdownItem } from "../types/api";

export function BreakdownCard({ title, items }: { title: string; items: BreakdownItem[] }) {
  const total = items.reduce((sum, item) => sum + item.clicks, 0);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
        <span className="text-xs text-zinc-400 tabular-nums">{total.toLocaleString()} clicks</span>
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-xs text-zinc-400">No data recorded yet</p>
      ) : (
        <ul className="space-y-3">
          {items.slice(0, 5).map((item) => {
            const pct = total > 0 ? (item.clicks / total) * 100 : 0;
            return (
              <li key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="max-w-[55%] truncate font-medium text-zinc-800">{item.name}</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="text-zinc-400">{pct.toFixed(1)}%</span>
                    <span className="w-12 text-right font-semibold text-zinc-900">{item.clicks.toLocaleString()}</span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${Math.max(pct, 2)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
