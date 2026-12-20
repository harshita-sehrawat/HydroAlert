import React from 'react';
import { WaterLevelStatus } from '../types';

interface VehicleClearanceGraphicProps {
  vehicleCategory: string;
  vehicleModel: string;
  currentDepthCm: number;
  clearanceLimitCm: number;
  status: WaterLevelStatus;
}

export const VehicleClearanceGraphic: React.FC<VehicleClearanceGraphicProps> = ({
  vehicleCategory,
  vehicleModel,
  currentDepthCm,
  clearanceLimitCm,
  status
}) => {
  const maxVisualCm = Math.max(20, clearanceLimitCm + 6);
  const waterPct = Math.min(92, Math.max(2, (currentDepthCm / maxVisualCm) * 100));
  const limitPct = Math.min(88, Math.max(12, (clearanceLimitCm / maxVisualCm) * 100));
  const isAtRisk = currentDepthCm >= clearanceLimitCm;

  const isCar =
    vehicleCategory.toLowerCase().includes('hatchback') ||
    vehicleCategory.toLowerCase().includes('sedan') ||
    vehicleCategory.toLowerCase().includes('suv');
  const isSuv = vehicleCategory.toLowerCase().includes('suv');
  const isPedestrian = vehicleCategory.toLowerCase().includes('pedestrian');

  const waterFillColor = isAtRisk
    ? 'from-rose-900/80 via-rose-700/60 to-rose-500/45'
    : status === 'CAUTION' || currentDepthCm >= clearanceLimitCm * 0.5
    ? 'from-amber-900/80 via-amber-700/55 to-amber-500/40'
    : 'from-cyan-900/75 via-cyan-600/50 to-cyan-400/35';

  const waterLineColor = isAtRisk
    ? '#fb7185'
    : status === 'CAUTION' || currentDepthCm >= clearanceLimitCm * 0.5
    ? '#fbbf24'
    : '#38bdf8';

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 relative overflow-hidden">
      <div className="flex items-center justify-between text-[11px] mb-2">
        <span className="font-semibold text-slate-300">
          Tailpipe &amp; Clearance Visualizer ({vehicleModel})
        </span>
        <span
          className={`font-mono font-bold tabular-nums ${
            isAtRisk ? 'text-rose-400' : currentDepthCm >= 3 ? 'text-amber-400' : 'text-emerald-400'
          }`}
        >
          {currentDepthCm.toFixed(1)} cm / {clearanceLimitCm.toFixed(1)} cm limit
        </span>
      </div>

      {/* Cross-Section Stage */}
      <div className="relative h-28 w-full rounded-lg bg-slate-900/90 border border-slate-800/90 overflow-hidden">
        {/* Subtle vertical elevation grid */}
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.12) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        {/* Road Asphalt Bed */}
        <div className="absolute bottom-0 left-0 right-0 h-2.5 bg-slate-800 border-t border-slate-700 z-20" />

        {/* Dynamic Vehicle Silhouette SVG */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 w-56 h-24 pointer-events-none flex items-end justify-center">
          {isCar ? (
            <svg viewBox="0 0 240 90" className="w-full h-full">
              {/* Car Body */}
              <path
                d={
                  isSuv
                    ? 'M22,64 L22,42 L44,38 L74,16 L166,16 L194,38 L216,42 L218,64 Z'
                    : 'M20,66 L22,46 L48,40 L80,20 L156,20 L188,40 L216,44 L218,66 Z'
                }
                fill="#1e293b"
                stroke="#64748b"
                strokeWidth="2"
              />
              {/* Windows */}
              <path
                d="M78,24 L116,24 L116,39 L56,39 Z M124,24 L154,24 L178,39 L124,39 Z"
                fill="#0f172a"
                stroke="#475569"
                strokeWidth="1.2"
              />
              {/* Exhaust Pipe */}
              <rect
                x="12"
                y={isSuv ? 58 : 61}
                width="14"
                height="4"
                rx="1.5"
                fill={isAtRisk ? '#f43f5e' : '#94a3b8'}
              />
              {/* Wheels */}
              <circle cx="62" cy="70" r="14" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
              <circle cx="62" cy="70" r="6" fill="#475569" />
              <circle cx="178" cy="70" r="14" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
              <circle cx="178" cy="70" r="6" fill="#475569" />
            </svg>
          ) : isPedestrian ? (
            <svg viewBox="0 0 180 90" className="w-40 h-full">
              <circle cx="90" cy="20" r="8" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
              <path
                d="M90,28 L90,54 M90,34 L74,48 M90,34 L106,46 M90,54 L78,80 M90,54 L104,80"
                stroke="#94a3b8"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 220 90" className="w-52 h-full">
              {/* Scooter / Motorcycle Silhouette */}
              <path
                d="M52,62 C55,44 74,40 94,42 L116,44 L136,22 L150,22 L144,48 C156,48 168,54 170,64 L62,64 Z"
                fill="#1e293b"
                stroke="#64748b"
                strokeWidth="2"
              />
              {/* Handlebar & Mirror */}
              <path d="M136,22 L130,14 L142,14" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              {/* Seat */}
              <path d="M62,40 C78,36 96,38 104,42 L66,44 Z" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
              {/* Exhaust Muffler (Critical Low Point) */}
              <rect
                x="38"
                y="62"
                width="30"
                height="6"
                rx="3"
                fill={isAtRisk ? '#f43f5e' : '#94a3b8'}
              />
              {/* Wheels */}
              <circle cx="62" cy="72" r="12" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
              <circle cx="62" cy="72" r="5" fill="#475569" />
              <circle cx="158" cy="72" r="12" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
              <circle cx="158" cy="72" r="5" fill="#475569" />
            </svg>
          )}
        </div>

        {/* Critical Exhaust Clearance Dashed Marker */}
        <div
          className="absolute left-0 right-0 border-t border-dashed border-rose-400/80 z-20 pointer-events-none transition-all duration-500"
          style={{ bottom: `${limitPct}%` }}
        >
          <span className="absolute right-2 -top-4 text-[10px] font-mono font-semibold text-rose-300 bg-slate-950/80 px-1.5 rounded">
            Tailpipe Limit ({clearanceLimitCm.toFixed(0)}cm)
          </span>
        </div>

        {/* Animated Rising Water Layer */}
        <div
          className={`absolute bottom-2 left-0 right-0 bg-gradient-to-t ${waterFillColor} z-15 transition-[height] duration-500 ease-out pointer-events-none overflow-hidden`}
          style={{ height: `${waterPct}%` }}
        >
          {/* Smooth SVG Water Surface Crest */}
          <svg
            viewBox="0 0 200 12"
            preserveAspectRatio="none"
            className="w-[200%] h-2.5 -mt-1 animate-hydro-wave"
          >
            <path
              d="M0,6 Q25,1 50,6 T100,6 T150,6 T200,6 L200,12 L0,12 Z"
              fill={waterLineColor}
              fillOpacity="0.45"
            />
          </svg>
        </div>

        {/* Current Water Depth Tag */}
        <div className="absolute top-2 left-2.5 z-20 text-[10px] font-mono bg-slate-950/85 border border-slate-800 px-2 py-0.5 rounded text-slate-200 tabular-nums">
          Water: {currentDepthCm.toFixed(1)} cm
        </div>
      </div>
    </div>
  );
};
