import React, { useState } from 'react';

export interface TrafficPoint {
  date: string;
  fullDate: string;
  clicks: number;
  visitors: number;
  redirectMs?: number;
}

const DEFAULT_DATA: TrafficPoint[] = [];

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

interface TrafficChartProps {
  data?: TrafficPoint[];
  showTimeToggle?: boolean;
  darkTooltip?: boolean;
}

export const TrafficChart: React.FC<TrafficChartProps> = ({
  data = DEFAULT_DATA,
  showTimeToggle = false,
  darkTooltip = false,
}) => {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [showClicks, setShowClicks] = useState(true);
  const [showVisitors, setShowVisitors] = useState(true);
  const [granularity, setGranularity] = useState<'daily' | 'weekly'>('daily');

  if (!data.length) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <h2 className="text-[30px] font-mono font-semibold">Click traffic over time</h2>
        <p className="py-16 text-center text-sm text-slate-400">No traffic recorded for this period.</p>
      </div>
    );
  }

  const width = 960;
  const height = 220;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 20;
  const padBottom = 28;
  const maxY = Math.max(1, ...data.map(d => d.clicks));

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const pointX = (index: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (index / (data.length - 1)) * plotW;

  const clickPoints = data.map((d, i) => ({
    x: pointX(i),
    y: padTop + plotH - (d.clicks / maxY) * plotH,
  }));

  const visitorPoints = data.map((d, i) => ({
    x: pointX(i),
    y: padTop + plotH - (d.visitors / maxY) * plotH,
  }));

  const clickLine = buildSmoothPath(clickPoints);
  const clickArea = `${clickLine} L ${clickPoints[clickPoints.length - 1].x} ${
    padTop + plotH
  } L ${clickPoints[0].x} ${padTop + plotH} Z`;

  const visitorLine = buildSmoothPath(visitorPoints);
  const visitorArea = `${visitorLine} L ${visitorPoints[visitorPoints.length - 1].x} ${
    padTop + plotH
  } L ${visitorPoints[0].x} ${padTop + plotH} Z`;

  const activePoint = data[activeIdx];
  const activeClickCoord = clickPoints[activeIdx];
  const activeVisitorCoord = visitorPoints[activeIdx];

  console.table({
  dataLength: data.length,
  plotW,
  plotH,
  firstPointX: clickPoints[0]?.x,
  firstPointY: clickPoints[0]?.y,
  firstColWidth: data.length === 1
    ? plotW
    : plotW / (data.length - 1),
  allPointsFinite: clickPoints.every(
    p => Number.isFinite(p.x) && Number.isFinite(p.y)
  )
});

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap mb-6 items-center gap-4">
          <h2 className="text-[30px] font-mono font-semibold text-slate-900">
            Click traffic over time
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowClicks((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                showClicks
                  ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-600/20'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-600" />
              Total clicks
            </button>
            <button
              type="button"
              onClick={() => setShowVisitors((s) => !s)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                showVisitors
                  ? 'bg-slate-100 text-slate-700 ring-1 ring-slate-300/80'
                  : 'bg-slate-50 text-slate-400'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-slate-500" />
              Unique visitors
            </button>
          </div>
        </div>

        {showTimeToggle && (
          <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setGranularity('daily')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                granularity === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => setGranularity('weekly')}
              className={`px-2.5 py-1 rounded-md transition-all ${
                granularity === 'weekly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Weekly
            </button>
          </div>
        )}
      </div>

      {/* Interactive SVG Area Chart */}
      <div className="relative w-full overflow-visible">
        {/* Floating Tooltip */}
        {activePoint && activeClickCoord && (
          <div
            style={{
              left: `${Math.min(Math.max((activeClickCoord.x / width) * 100, 12), 88)}%`,
              top: `${Math.max((activeClickCoord.y / height) * 100 - 34, -8)}%`,
            }}
            className={`-translate-x-1/2 pointer-events-none absolute z-10 min-w-[164px] rounded-xl px-3.5 py-2.5 text-xs shadow-lg border transition-all duration-150 ${
              darkTooltip
                ? 'bg-[#111827] text-white border-slate-800'
                : 'bg-white text-slate-800 border-slate-200/90'
            }`}
          >
            <div
              className={`font-semibold mb-1.5 ${
                darkTooltip ? 'text-slate-200' : 'text-slate-900'
              }`}
            >
              {activePoint.fullDate}
            </div>
            <div className="flex items-center justify-between gap-4 py-0.5">
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className={darkTooltip ? 'text-slate-300' : 'text-slate-600'}>
                  Total clicks
                </span>
              </span>
              <span className="font-semibold tabular-nums">
                {activePoint.clicks.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-0.5">
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span className={darkTooltip ? 'text-slate-300' : 'text-slate-600'}>
                  Unique visitors
                </span>
              </span>
              <span className="font-semibold tabular-nums">
                {activePoint.visitors.toLocaleString()}
              </span>
            </div>
            {darkTooltip && activePoint.redirectMs && (
              <div className="flex items-center justify-between gap-4 py-0.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-slate-300">Redirect time</span>
                </span>
                <span className="font-semibold tabular-nums">
                  {activePoint.redirectMs}ms
                </span>
              </div>
            )}
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-[220px] overflow-visible select-none"
        >
          <defs>
            <linearGradient id="clicksGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="visitorsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#64748B" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#64748B" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines + Y Labels */}
          {[0, 1000, 2000, 3000, 4000].map((val) => {
            const y = padTop + plotH - (val / maxY) * plotH;
            return (
              <g key={val}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#F1F5F9"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px]"
                >
                  {val === 0 ? '0' : `${val / 1000}K`}
                </text>
              </g>
            );
          })}

          {/* Area Fills & Smooth Curves */}
          {showVisitors && (
            <>
              <path d={visitorArea} fill="url(#visitorsGradient)" />
              <path
                d={visitorLine}
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {showClicks && (
            <>
              <path d={clickArea} fill="url(#clicksGradient)" />
              <path
                d={clickLine}
                fill="none"
                stroke="#2563EB"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Vertical Active Guide Line */}
          {activeClickCoord && (
            <line
              x1={activeClickCoord.x}
              y1={padTop}
              x2={activeClickCoord.x}
              y2={padTop + plotH}
              stroke="#CBD5E1"
              strokeDasharray="3 3"
              strokeWidth="1.25"
            />
          )}

          {/* Active Data Dots */}
          {showVisitors && activeVisitorCoord && (
            <circle
              cx={activeVisitorCoord.x}
              cy={activeVisitorCoord.y}
              r="4.5"
              className="fill-slate-500 stroke-white stroke-[2.5]"
            />
          )}
          {showClicks && activeClickCoord && (
            <circle
              cx={activeClickCoord.x}
              cy={activeClickCoord.y}
              r="5"
              className="fill-blue-600 stroke-white stroke-[2.5]"
            />
          )}

          {/* X-Axis Labels */}
          {data.map((d, i) => (
            <text
              key={d.date}
              x={clickPoints[i].x}
              y={height - 6}
              textAnchor="middle"
              className={`text-[11px] transition-colors ${
                i === activeIdx ? 'fill-slate-900 font-semibold' : 'fill-slate-400'
              }`}
            >
              {d.date}
            </text>
          ))}

          {/* Invisible Hover Columns */}
          {data.map((d, i) => {
            const isSinglePoint = data.length === 1;
            const colW = isSinglePoint
              ? plotW
              : plotW / (data.length - 1);

            const x = isSinglePoint
              ? padLeft
              : clickPoints[i].x - colW / 2;
            return (
              <rect
                key={d.date}
                x={x}
                y={padTop}
                width={colW}
                height={plotH + padBottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(i)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};
