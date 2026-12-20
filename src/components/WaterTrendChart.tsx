import React, { useState } from 'react';
import { HistoricalPoint, WaterLevelStatus } from '../types';
import { TrendingUp, Clock, AlertCircle } from 'lucide-react';

interface WaterTrendChartProps {
  history: HistoricalPoint[];
  currentDepthCm: number;
  currentStatus: WaterLevelStatus;
}

export const WaterTrendChart: React.FC<WaterTrendChartProps> = ({
  history,
  currentDepthCm,
  currentStatus
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // SVG Chart dimensions
  const svgWidth = 800;
  const svgHeight = 260;
  const padding = { top: 25, right: 30, bottom: 40, left: 45 };

  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = svgHeight - padding.top - padding.bottom;

  // Max scale is 12 cm or slightly above max depth
  const maxScaleY = 12.0;

  // Compute (x, y) coordinates for points
  const points = history.map((pt, i) => {
    const x = padding.left + (i / Math.max(1, history.length - 1)) * plotWidth;
    const y = padding.top + plotHeight - (Math.min(maxScaleY, pt.depthCm) / maxScaleY) * plotHeight;
    return { x, y, pt };
  });

  // Smooth cubic bezier SVG path string
  const pathD = points.reduce((acc, curr, idx, arr) => {
    if (idx === 0) return `M ${curr.x},${curr.y}`;
    const prev = arr[idx - 1];
    const cx = (prev.x + curr.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${curr.y} ${curr.x},${curr.y}`;
  }, '');

  // Area under line
  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x},${padding.top + plotHeight} L ${points[0].x},${padding.top + plotHeight} Z`
    : '';

  // Threshold Y positions
  const cautionY = padding.top + plotHeight - (3.0 / maxScaleY) * plotHeight;
  const hazardY = padding.top + plotHeight - (7.0 / maxScaleY) * plotHeight;

  // Max and Min values in history
  const maxDepth = Math.max(...history.map(h => h.depthCm), currentDepthCm);
  const minDepth = Math.min(...history.map(h => h.depthCm), currentDepthCm);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 lg:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              Historical Water Level Trend (Last 60 Minutes)
            </h3>
            <span className="text-xs bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded">
              Predictive Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Continuous ultrasonic sampling &middot; Threshold cross points at 3.0 cm and 7.0 cm
          </p>
        </div>

        {/* Key historical metrics */}
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <div className="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            Min: <span className="text-emerald-400 font-semibold tabular-nums">{minDepth.toFixed(1)} cm</span>
          </div>
          <div className="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            Max: <span className="text-rose-400 font-semibold tabular-nums">{maxDepth.toFixed(1)} cm</span>
          </div>
          <div className="bg-slate-950 px-2.5 py-1 rounded border border-slate-800">
            Current: <span className="text-cyan-400 font-semibold tabular-nums">{currentDepthCm.toFixed(1)} cm</span>
          </div>
        </div>
      </div>

      {/* Main SVG Time-Series Chart */}
      <div className="mt-5 relative bg-[#080c15] rounded-2xl border border-slate-800/90 p-3 overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto select-none"
        >
          <defs>
            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="trendStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#fb7185" />
            </linearGradient>
          </defs>

          {/* Color Background Danger / Caution Zones */}
          <rect
            x={padding.left}
            y={padding.top}
            width={plotWidth}
            height={hazardY - padding.top}
            fill="rgba(225, 29, 72, 0.07)"
          />
          <rect
            x={padding.left}
            y={hazardY}
            width={plotWidth}
            height={cautionY - hazardY}
            fill="rgba(245, 158, 11, 0.05)"
          />
          <rect
            x={padding.left}
            y={cautionY}
            width={plotWidth}
            height={padding.top + plotHeight - cautionY}
            fill="rgba(16, 185, 129, 0.04)"
          />

          {/* Horizontal Grid lines */}
          {[0, 3, 7, 10, 12].map((val) => {
            const y = padding.top + plotHeight - (val / maxScaleY) * plotHeight;
            const isHazard = val === 7;
            const isCaution = val === 3;

            return (
              <g key={val}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={padding.left + plotWidth}
                  y2={y}
                  stroke={isHazard ? 'rgba(244, 63, 94, 0.4)' : isCaution ? 'rgba(245, 158, 11, 0.3)' : 'rgba(51, 65, 85, 0.35)'}
                  strokeDasharray={isHazard || isCaution ? '4 3' : undefined}
                  strokeWidth="1"
                />
                <text
                  x={padding.left - 8}
                  y={y + 3}
                  fill={isHazard ? '#fb7185' : isCaution ? '#fbbf24' : '#64748b'}
                  fontSize="10"
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  {val}cm
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <path d={areaD} fill="url(#trendGradient)" />

          {/* Smooth Line path */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#trendStroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Points + NWF Lollipop Stems */}
          {points.map(({ x, y, pt }, idx) => {
            const isHovered = hoveredIndex === idx;
            const isCurrent = idx === points.length - 1;
            const dotColor = pt.status === 'HAZARD' ? '#fb7185' : pt.status === 'CAUTION' ? '#fbbf24' : '#34d399';

            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {/* Vertical stem */}
                <line
                  x1={x}
                  y1={y}
                  x2={x}
                  y2={padding.top + plotHeight}
                  stroke={dotColor}
                  strokeOpacity={isCurrent || isHovered ? 0.55 : 0.22}
                  strokeWidth={isCurrent || isHovered ? 2 : 1.5}
                />
                {isCurrent && (
                  <circle cx={x} cy={y} r="10" fill={dotColor} fillOpacity="0.22" />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isCurrent ? 5.5 : isHovered ? 5 : 3.5}
                  fill={dotColor}
                  stroke="#ffffff"
                  strokeWidth={isCurrent || isHovered ? 2 : 1}
                />
              </g>
            );
          })}

          {/* X-Axis Time Labels */}
          {points.map(({ x, pt }, idx) => {
            // Show every alternate label to prevent crowding
            if (idx % 2 !== 0 && idx !== points.length - 1) return null;
            return (
              <text
                key={idx}
                x={x}
                y={padding.top + plotHeight + 20}
                fill="#94a3b8"
                fontSize="10"
                fontFamily="monospace"
                textAnchor="middle"
              >
                {pt.timeStr}
              </text>
            );
          })}
        </svg>

        {/* Hovered point tooltip overlay */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <div
            className="absolute bg-slate-900 border border-slate-700 text-white text-xs px-2.5 py-1.5 rounded shadow-lg pointer-events-none transform -translate-x-1/2 -translate-y-full"
            style={{
              left: `${(points[hoveredIndex].x / svgWidth) * 100}%`,
              top: `${(points[hoveredIndex].y / svgHeight) * 100}%`,
              marginTop: '-8px'
            }}
          >
            <div className="font-mono text-cyan-400 font-bold">
              {points[hoveredIndex].pt.depthCm.toFixed(1)} cm
            </div>
            <div className="text-[10px] text-slate-400">
              {points[hoveredIndex].pt.timeStr} &middot; {points[hoveredIndex].pt.status}
            </div>
          </div>
        )}
      </div>

      {/* Forecast & Early Warning Callout */}
      <div className="mt-4 p-3.5 bg-slate-950/70 border border-slate-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-slate-300">
            <strong>Predictive Model:</strong>{' '}
            {currentStatus === 'HAZARD'
              ? 'Water level exceeded hazard baseline at 07:18 AM. MCG Drainage Pump #1 actively stabilizing rise.'
              : 'Water accumulation rate is manageable. Projected crest is safely below 4.5 cm.'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-cyan-400 font-mono shrink-0">
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Sampling Interval: 2.0s</span>
        </div>
      </div>
    </div>
  );
};
