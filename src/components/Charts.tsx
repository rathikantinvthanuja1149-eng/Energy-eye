import React, { useMemo, useState } from 'react';
import { Classroom, TimeSeriesPoint } from '../types';

interface ConsumptionChartProps {
  data: TimeSeriesPoint[];
  tariffPerKwh: number;
  height?: number;
}

export const ConsumptionAreaChart: React.FC<ConsumptionChartProps> = ({
  data,
  tariffPerKwh,
  height = 280,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 760;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = useMemo(() => {
    const peak = Math.max(
      ...data.map((d) => Math.max(d.consumptionKwh, d.expectedKwh)),
      10
    );
    return Math.ceil((peak * 1.15) / 5) * 5;
  }, [data]);

  const points = useMemo(() => {
    const count = Math.max(data.length - 1, 1);
    return data.map((d, i) => {
      const x = padLeft + (i / count) * plotW;
      const yCons = padTop + plotH - (d.consumptionKwh / maxVal) * plotH;
      const yExp = padTop + plotH - (d.expectedKwh / maxVal) * plotH;
      const yWaste = padTop + plotH - (d.wastedKwh / maxVal) * plotH;
      return { ...d, x, yCons, yExp, yWaste };
    });
  }, [data, maxVal, plotH, plotW]);

  const consPath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yCons.toFixed(1)}`)
      .join(' ');
  }, [points]);

  const expPath = useMemo(() => {
    if (points.length === 0) return '';
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.yExp.toFixed(1)}`)
      .join(' ');
  }, [points]);

  const areaPath = useMemo(() => {
    if (points.length === 0) return '';
    const first = points[0];
    const last = points[points.length - 1];
    return `${consPath} L ${last.x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${first.x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
  }, [consPath, points, plotH]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    value: Math.round(maxVal * t),
    y: padTop + plotH - t * plotH,
  }));

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Electricity consumption and baseline comparison chart"
      >
        <defs>
          <linearGradient id="pgAreaBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines and Y-axis values */}
        {yTicks.map((tick) => (
          <g key={tick.value}>
            <line
              x1={padLeft}
              y1={tick.y}
              x2={width - padRight}
              y2={tick.y}
              stroke="#E2E8F0"
              strokeDasharray="3 3"
            />
            <text
              x={padLeft - 10}
              y={tick.y + 4}
              textAnchor="end"
              className="fill-slate-400 text-[11px] font-mono tabular-nums"
            >
              {tick.value}
            </text>
          </g>
        ))}

        {/* Area fill */}
        <path d={areaPath} fill="url(#pgAreaBlue)" />

        {/* Expected Baseline Line */}
        <path
          d={expPath}
          fill="none"
          stroke="#10B981"
          strokeWidth="2"
          strokeDasharray="5 4"
        />

        {/* Actual Consumption Line */}
        <path
          d={consPath}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hover vertical crosshair */}
        {activePoint && (
          <line
            x1={activePoint.x}
            y1={padTop}
            x2={activePoint.x}
            y2={padTop + plotH}
            stroke="#94A3B8"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        )}

        {/* X-axis labels & interactive hover columns */}
        {points.map((pt, idx) => {
          const sliceWidth = plotW / Math.max(points.length, 1);
          const isActive = hoveredIdx === idx;
          return (
            <g key={pt.label}>
              <text
                x={pt.x}
                y={height - 10}
                textAnchor="middle"
                className={`text-[11px] font-mono ${
                  isActive ? 'fill-navy-900 font-semibold' : 'fill-slate-500'
                }`}
              >
                {pt.label}
              </text>

              <circle
                cx={pt.x}
                cy={pt.yCons}
                r={isActive ? 5.5 : 3.5}
                fill={isActive ? '#2563EB' : '#FFFFFF'}
                stroke="#2563EB"
                strokeWidth="2"
              />

              <circle
                cx={pt.x}
                cy={pt.yExp}
                r={isActive ? 4.5 : 2.5}
                fill="#10B981"
              />

              <rect
                x={pt.x - sliceWidth / 2}
                y={padTop}
                width={sliceWidth}
                height={plotH + padBottom}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          );
        })}
      </svg>

      {/* Interactive Tooltip */}
      {activePoint && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-navy-700 bg-navy-900 px-3.5 py-2.5 text-xs text-white shadow-lg"
          style={{
            left: `${Math.min(72, Math.max(6, (activePoint.x / width) * 100 - 10))}%`,
          }}
        >
          <div className="font-display font-semibold text-white mb-1.5">
            {activePoint.label}
          </div>
          <div className="space-y-1 font-mono tabular-nums">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-300">Actual Usage</span>
              <span className="text-electric-400 font-medium">
                {activePoint.consumptionKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-300">Expected</span>
              <span className="text-emerald-400 font-medium">
                {activePoint.expectedKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-300">Wasted</span>
              <span className="text-amber-300 font-medium">
                {activePoint.wastedKwh.toFixed(1)} kWh
              </span>
            </div>
            <div className="border-t border-navy-700 pt-1 mt-1 flex items-center justify-between gap-4">
              <span className="text-slate-300">Est. Cost</span>
              <span className="text-white font-semibold">
                ₹{Math.round(activePoint.consumptionKwh * tariffPerKwh).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface ClassroomBarChartProps {
  classrooms: Classroom[];
  metric: 'dailyKwh' | 'weeklyKwh' | 'monthlyKwh';
}

export const ClassroomComparisonChart: React.FC<ClassroomBarChartProps> = ({
  classrooms,
  metric,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const maxVal = useMemo(() => {
    const peak = Math.max(...classrooms.map((c) => c[metric]), 10);
    return Math.ceil((peak * 1.15) / 10) * 10;
  }, [classrooms, metric]);

  return (
    <div className="space-y-3.5">
      {classrooms.map((room) => {
        const value = room[metric];
        const totalPct = Math.min(100, (value / maxVal) * 100);
        const wastedEstimate =
          metric === 'dailyKwh'
            ? room.wastedKwhToday
            : metric === 'weeklyKwh'
            ? Number((room.wastedKwhToday * 5.2).toFixed(1))
            : Number((room.wastedKwhToday * 21.5).toFixed(1));
        const wastedPct = value > 0 ? Math.min(totalPct, (wastedEstimate / maxVal) * 100) : 0;
        const usefulPct = Math.max(0, totalPct - wastedPct);
        const isHovered = hoveredId === room.id;

        return (
          <div
            key={room.id}
            onMouseEnter={() => setHoveredId(room.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={`rounded-lg px-3 py-2 transition-colors duration-150 ${
              isHovered ? 'bg-slate-50' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-3 text-sm mb-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-medium text-navy-900 truncate">{room.name}</span>
                <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
                  {room.block}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono tabular-nums text-xs shrink-0">
                {wastedEstimate > 0 && (
                  <span className="text-amber-700">
                    {wastedEstimate.toFixed(1)} kWh wasted
                  </span>
                )}
                <span className="font-semibold text-navy-900">
                  {value.toFixed(1)} kWh
                </span>
              </div>
            </div>

            <div className="h-3 w-full rounded-md bg-slate-100 overflow-hidden flex">
              <div
                className="h-full bg-electric-500 transition-all duration-300"
                style={{ width: `${usefulPct}%` }}
                title={`Useful consumption: ${(value - wastedEstimate).toFixed(1)} kWh`}
              />
              {wastedPct > 0 && (
                <div
                  className="h-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${wastedPct}%` }}
                  title={`Estimated wastage: ${wastedEstimate.toFixed(1)} kWh`}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
