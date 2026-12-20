import React from 'react';
import { WaterLevelStatus, WeatherSnapshot, HistoricalPoint } from '../types';
import {
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  TrendingUp,
  TrendingDown,
  Minus,
  Volume2,
  ShieldAlert,
  CloudRain,
  Sun,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import gurugramMonsoonImg from '../assets/images/sector14_gurugram_monsoon_1794281542651.jpg';

interface StatusHeaderProps {
  status: WaterLevelStatus;
  currentDepthCm: number;
  rateOfRise: number;
  buzzerActive: boolean;
  onTestBuzzer: () => void;
  isMuted: boolean;
  isBlynkConnected: boolean;
  weather: WeatherSnapshot;
  history: HistoricalPoint[];
}

export const StatusHeader: React.FC<StatusHeaderProps> = ({
  status,
  currentDepthCm,
  rateOfRise,
  buzzerActive,
  onTestBuzzer,
  isMuted,
  isBlynkConnected,
  weather,
  history
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'SAFE':
        return {
          border: 'border-emerald-500/30',
          accentHex: '#34d399',
          glowHex: 'rgba(16, 185, 129, 0.22)',
          skyOverlay: 'from-slate-950/90 via-slate-900/75 to-emerald-950/55',
          badgeBg: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30',
          title: 'ROAD SURFACE SAFE FOR COMMUTE',
          headline: 'Clear Surface · Sector 14 Passable',
          advice:
            'Water depth is under 3.0 cm. Standard traffic flow across Sector 14 Market Road and intersections.',
          icon: CheckCircle2,
          colorCode: 'text-emerald-300'
        };
      case 'CAUTION':
        return {
          border: 'border-amber-500/35',
          accentHex: '#fbbf24',
          glowHex: 'rgba(245, 158, 11, 0.22)',
          skyOverlay: 'from-slate-950/92 via-slate-900/80 to-amber-950/50',
          badgeBg: 'bg-amber-500/15 text-amber-300 border border-amber-400/30',
          title: 'WATERLOGGING CAUTION ADVISED',
          headline: 'Cloudy Pooling · Market Dip (3 – 7 cm)',
          advice:
            'Standing water conceals minor potholes. Keep steady low-gear throttle so exhaust pressure stays positive.',
          icon: AlertTriangle,
          colorCode: 'text-amber-300'
        };
      case 'HAZARD':
      default:
        return {
          border: 'border-rose-500/40',
          accentHex: '#fb7185',
          glowHex: 'rgba(244, 63, 94, 0.26)',
          skyOverlay: 'from-[#070b14]/95 via-[#111827]/80 to-[#1e1b2e]/85',
          badgeBg: 'bg-rose-500/20 text-rose-300 border border-rose-400/35',
          title: 'FLASH FLOOD HAZARD — ROAD BLOCKED',
          headline: 'Stormy · Two-Wheeler Hydro-Lock Danger',
          advice:
            'Sector 14 Market Road (>7.0 cm) is submerged. Scooter exhaust pipes will flood — divert via Old Delhi Road Elevated Bypass.',
          icon: AlertOctagon,
          colorCode: 'text-rose-300'
        };
    }
  };

  const config = getStatusConfig();
  const StatusIcon = config.icon;
  const showRainFX = status !== 'SAFE' || weather.isRaining;

  // Build smooth timeline spline points for the bottom WeatherWise-style wave
  const timelineItems = history.length > 0 ? history.slice(-6) : [
    { timeStr: '06:55', timestamp: 0, depthCm: 2.1, status: 'SAFE' as WaterLevelStatus },
    { timeStr: '07:05', timestamp: 1, depthCm: 3.8, status: 'CAUTION' as WaterLevelStatus },
    { timeStr: '07:15', timestamp: 2, depthCm: 5.2, status: 'CAUTION' as WaterLevelStatus },
    { timeStr: '07:25', timestamp: 3, depthCm: 7.1, status: 'HAZARD' as WaterLevelStatus },
    { timeStr: '07:35', timestamp: 4, depthCm: 8.2, status: 'HAZARD' as WaterLevelStatus },
    { timeStr: 'Now', timestamp: 5, depthCm: currentDepthCm, status }
  ];

  // Replace last label with Now + live currentDepthCm
  const waveData = timelineItems.map((pt, idx) =>
    idx === timelineItems.length - 1
      ? { ...pt, timeStr: 'Now', depthCm: currentDepthCm }
      : pt
  );

  const svgW = 900;
  const svgH = 66;
  const padX = 56;
  const spanX = svgW - padX * 2;
  const maxD = Math.max(12, ...waveData.map((d) => d.depthCm));

  const wavePts = waveData.map((d, idx) => {
    const x = padX + (idx / Math.max(1, waveData.length - 1)) * spanX;
    const y = 50 - (Math.min(maxD, d.depthCm) / maxD) * 34;
    return { x, y, label: d.timeStr, val: d.depthCm };
  });

  // Smooth Catmull-Rom / midpoint bezier path
  const smoothPath = wavePts.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + p.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
  }, '');

  const activeWavePt = wavePts[wavePts.length - 1];

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl shadow-2xl transition-colors duration-500 ${config.border}`}
    >
      {/* Layer 1: Photographic Monsoon Backdrop */}
      <img
        src={gurugramMonsoonImg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none mix-blend-luminosity"
      />

      {/* Layer 2: Dynamic Atmospheric Sky Gradient */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-br ${config.skyOverlay} pointer-events-none transition-all duration-700`}
      />

      {/* Layer 3: Ambient Weather Glow + Storm / Clearing Sky Cloud SVG */}
      <div
        aria-hidden="true"
        className="absolute -top-24 right-12 w-[420px] h-[300px] rounded-full blur-3xl pointer-events-none transition-colors duration-700"
        style={{ background: config.glowHex }}
      />

      {status === 'HAZARD' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-radial from-sky-300/10 via-transparent to-transparent animate-hydro-storm pointer-events-none"
        />
      )}

      {/* Drifting Volumetric Cloud / Sun Orb Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 160"
        className="hidden md:block absolute top-0 right-16 w-[340px] h-[160px] opacity-40 pointer-events-none select-none animate-hydro-cloud"
      >
        <defs>
          <radialGradient id="heroSunOrb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={status === 'SAFE' ? '#fcd34d' : '#94a3b8'} stopOpacity="0.55" />
            <stop offset="100%" stopColor={status === 'SAFE' ? '#f59e0b' : '#475569'} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroCloudBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={status === 'SAFE' ? '#e2e8f0' : '#64748b'} stopOpacity="0.48" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <circle cx="245" cy="54" r="54" fill="url(#heroSunOrb)" />
        <path
          d="M72,118 C48,118 32,102 36,80 C40,62 58,52 76,56 C86,32 114,20 140,28 C162,14 198,20 214,44 C236,42 256,58 258,80 C276,82 288,96 286,112 C284,122 272,126 258,126 L78,126 Z"
          fill="url(#heroCloudBody)"
        />
      </svg>

      {/* Subtle Rain Streaks when Caution/Hazard/Raining */}
      {showRainFX && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
          {[12, 26, 39, 52, 64, 77, 88].map((leftPct, idx) => (
            <span
              key={leftPct}
              className="absolute top-0 w-[1px] h-10 bg-gradient-to-b from-transparent via-cyan-300/60 to-transparent animate-hydro-rain"
              style={{
                left: `${leftPct}%`,
                animationDelay: `${idx * 0.23}s`,
                animationDuration: status === 'HAZARD' ? '1.05s' : '1.65s'
              }}
            />
          ))}
        </div>
      )}

      {/* Main Content Container */}
      <div className="relative z-10 p-5 sm:p-6 lg:px-7 lg:pt-6 lg:pb-4">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold text-white">Sector 14, Gurugram</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">Primary Ultrasonic Node</span>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${config.badgeBg}`}>
              {config.title}
            </span>
            <span className="hidden sm:inline-block text-[11px] font-mono text-slate-300 bg-white/[0.05] border border-white/10 px-2.5 py-1 rounded-md">
              {isBlynkConnected ? 'Blynk Live' : 'Hardware Sim'}
            </span>
          </div>
        </div>

        {/* Hero Row: Giant Depth Metric + Editorial Condition + Floating Glass Cards */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Giant Readout & Condition */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 min-w-0">
            {/* Hero Depth Figure (WeatherWise Temperature Style) */}
            <div className="flex items-center gap-3.5 shrink-0">
              <div className={`p-3 rounded-2xl ${config.badgeBg} backdrop-blur-md`}>
                <StatusIcon className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-5xl sm:text-6xl font-light tracking-tight text-white tabular-nums leading-none">
                    {currentDepthCm.toFixed(1)}
                  </span>
                  <span className="text-lg font-medium text-slate-400">cm</span>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-mono">
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-emerald-300">
                    Safe &lt;3
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-rose-300">
                    Limit 7cm
                  </span>
                </div>
              </div>
            </div>

            {/* Condition Title & Commuter Advice */}
            <div className="min-w-0 border-l-0 sm:border-l border-white/10 sm:pl-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={status}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.24 }}
                >
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    {config.headline}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed mt-1">
                    {config.advice}
                  </p>
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const msg = new SpeechSynthesisUtterance(
                      status === 'HAZARD'
                        ? `HydroAlert Warning. Water depth at Sector 14 Market Road is ${currentDepthCm.toFixed(1)} centimeters. Two-wheelers take Old Delhi Road elevated bypass.`
                        : status === 'CAUTION'
                        ? `HydroAlert Caution. Water depth is ${currentDepthCm.toFixed(1)} centimeters. Ride slowly in center lane.`
                        : `HydroAlert Safe. Sector 14 roads are clear at ${currentDepthCm.toFixed(1)} centimeters.`
                    );
                    msg.rate = 1.0;
                    window.speechSynthesis.speak(msg);
                  }
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-cyan-300 border border-white/10 backdrop-blur-md transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hear Voice Commuter Alert</span>
              </button>
            </div>
          </div>

          {/* Right: Translucent Glass Metric Cards (WeatherWise / Dark Bento) */}
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            {/* Live Sector 14 Weather */}
            <div
              className="bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-xl p-3 text-center min-w-[106px]"
              title={weather.isLive ? `Live Sector 14 Weather (${weather.updatedAt || 'Now'})` : 'Sector 14 Weather'}
            >
              <div className="text-[11px] text-slate-400 mb-1 font-medium flex items-center justify-center gap-1">
                {weather.isRaining ? (
                  <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>Sec 14 Rain</span>
              </div>
              <div className="text-lg font-bold font-mono tabular-nums text-white leading-tight">
                {weather.rainMmHr !== null ? weather.rainMmHr.toFixed(1) : '--'}
                <span className="text-[10px] font-sans text-slate-400 ml-0.5">mm/h</span>
              </div>
              <div className="text-[10px] text-slate-300 truncate mt-0.5">
                {weather.temperatureC !== null ? `${Math.round(weather.temperatureC)}°C · ` : ''}
                {weather.conditionLabel}
              </div>
            </div>

            {/* Rate of Rise */}
            <div className="bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-xl p-3 text-center min-w-[106px]">
              <div className="text-[11px] text-slate-400 mb-1 font-medium">Rise Rate</div>
              <div className="text-lg font-bold font-mono tabular-nums flex items-center justify-center gap-1 text-white leading-tight">
                {rateOfRise > 0.05 ? (
                  <>
                    <TrendingUp className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-300">+{rateOfRise.toFixed(1)}</span>
                  </>
                ) : rateOfRise < -0.05 ? (
                  <>
                    <TrendingDown className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">{rateOfRise.toFixed(1)}</span>
                  </>
                ) : (
                  <>
                    <Minus className="w-4 h-4 text-slate-400" />
                    <span>0.0</span>
                  </>
                )}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">cm / min</div>
            </div>

            {/* 5V Buzzer Siren */}
            <div className="bg-white/[0.05] backdrop-blur-md border border-white/10 rounded-xl p-3 text-center min-w-[106px] flex flex-col justify-between">
              <div className="text-[11px] text-slate-400 mb-1 font-medium flex items-center justify-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>5V Siren</span>
              </div>
              <button
                onClick={onTestBuzzer}
                className={`w-full text-[11px] font-semibold px-2 py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1 ${
                  buzzerActive
                    ? 'bg-rose-500/30 text-rose-200 border border-rose-400/50 animate-pulse'
                    : 'bg-white/[0.08] hover:bg-white/[0.14] text-slate-200 border border-white/10'
                }`}
                title="Test the physical 5V active buzzer alarm"
              >
                <Volume2 className="w-3 h-3" />
                <span>{buzzerActive ? (isMuted ? 'ACTIVE' : 'BEEPING') : 'Test'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom WeatherWise-Style Glowing Depth Timeline Spline */}
        <div className="mt-5 pt-3 border-t border-white/[0.08]">
          <div className="grid grid-cols-6 gap-1 text-center text-[11px] text-slate-400 mb-0.5">
            {wavePts.map((pt, idx) => {
              const isNow = idx === wavePts.length - 1;
              return (
                <span
                  key={`${pt.label}-${idx}`}
                  className={isNow ? 'text-white font-semibold' : 'text-slate-400'}
                >
                  {pt.label}
                </span>
              );
            })}
          </div>

          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-14 overflow-visible select-none">
            <defs>
              <linearGradient id="heroWaveStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(148,163,184,0.25)" />
                <stop offset="70%" stopColor="rgba(56,189,248,0.65)" />
                <stop offset="100%" stopColor={config.accentHex} />
              </linearGradient>
              <radialGradient id="heroActiveHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="35%" stopColor={config.accentHex} stopOpacity="0.6" />
                <stop offset="100%" stopColor={config.accentHex} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Baseline */}
            <line
              x1={padX}
              y1="56"
              x2={svgW - padX}
              y2="56"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />

            {/* Vertical highlight drop on active point */}
            <line
              x1={activeWavePt.x}
              y1={activeWavePt.y}
              x2={activeWavePt.x}
              y2="58"
              stroke="rgba(255,255,255,0.28)"
              strokeDasharray="2 3"
              strokeWidth="1"
            />

            {/* Smooth Spline Curve */}
            <path
              d={smoothPath}
              fill="none"
              stroke="url(#heroWaveStroke)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Nodes */}
            {wavePts.map((pt, idx) => {
              const isNow = idx === wavePts.length - 1;
              return isNow ? (
                <g key={idx}>
                  <circle cx={pt.x} cy={pt.y} r="13" fill="url(#heroActiveHalo)" />
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#ffffff" />
                </g>
              ) : (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r="2.2"
                  fill="rgba(148, 163, 184, 0.55)"
                />
              );
            })}
          </svg>

          <div className="grid grid-cols-6 gap-1 text-center font-mono text-[11px] tabular-nums">
            {wavePts.map((pt, idx) => {
              const isNow = idx === wavePts.length - 1;
              return (
                <span
                  key={`val-${idx}`}
                  className={isNow ? 'text-white font-bold' : 'text-slate-400'}
                >
                  {pt.val.toFixed(1)}cm
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
