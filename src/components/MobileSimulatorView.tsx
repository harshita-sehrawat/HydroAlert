import React, { useState } from 'react';
import {
  TelemetryData,
  WaterLevelStatus,
  PersonaProfile,
  HotspotLocation,
  WeatherSnapshot,
  MunicipalLogEntry
} from '../types';
import {
  Navigation,
  ShieldCheck,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  Check,
  Radio,
  CloudRain,
  Sun,
  PhoneCall,
  AlertTriangle,
  Share2,
  Info,
  X,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { HydroAlertLogo } from './HydroAlertLogo';
import { VehicleClearanceGraphic } from './VehicleClearanceGraphic';

interface MobileSimulatorViewProps {
  telemetry: TelemetryData;
  status: WaterLevelStatus;
  persona: PersonaProfile;
  hotspots: HotspotLocation[];
  weather: WeatherSnapshot;
  recentCitizenReports: MunicipalLogEntry[];
  onSetDepth: (val: number) => void;
  isBlynkConnected: boolean;
  onOpenBlynkConfig: () => void;
  onTestBuzzer: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenRoutePlanner: () => void;
  onSubmitCitizenReport: (location: string, depthCategory: string, notes: string) => void;
  onReplayIntro: () => void;
  activeRouteName: string;
}

export const MobileSimulatorView: React.FC<MobileSimulatorViewProps> = ({
  telemetry,
  status,
  persona,
  weather,
  recentCitizenReports,
  onSetDepth,
  isBlynkConnected,
  onOpenBlynkConfig,
  onTestBuzzer,
  isMuted,
  onToggleMute,
  onOpenRoutePlanner,
  onSubmitCitizenReport,
  onReplayIntro,
  activeRouteName
}) => {
  const [activeTab, setActiveTab] = useState<'home' | 'detour' | 'report' | 'sos'>('home');
  const [showQuickMenu, setShowQuickMenu] = useState(false);

  // Citizen Report controlled state
  const [reportLocation, setReportLocation] = useState('Near Sector 14 Market Gate 3');
  const [reportDepth, setReportDepth] = useState('Exhaust level / Knee-deep (>7 cm)');
  const [reportNotes, setReportNotes] = useState('');
  const [reportSent, setReportSent] = useState(false);

  // SOS Share feedback
  const [sosCopied, setSosCopied] = useState(false);

  const depth = telemetry.currentDepthCm;
  const clearanceLimit = Math.max(1, persona.exhaustClearanceCm || 7.0);
  const isVehicleAtRisk = depth >= clearanceLimit;

  const speakMobileAlert = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const msg = new SpeechSynthesisUtterance(
        isVehicleAtRisk || status === 'HAZARD'
          ? `HydroAlert Warning for ${persona.vehicleModel}. Sector 14 Market Road depth is ${depth.toFixed(1)} centimeters, exceeding your ${clearanceLimit.toFixed(1)} centimeter clearance. Take Old Delhi Road bypass.`
          : status === 'CAUTION'
          ? `HydroAlert Caution. Water depth is ${depth.toFixed(1)} centimeters. Maintain steady throttle.`
          : `HydroAlert Safe. Sector 14 roads are clear at ${depth.toFixed(1)} centimeters.`
      );
      window.speechSynthesis.speak(msg);
    }
  };

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportLocation.trim()) return;
    onSubmitCitizenReport(reportLocation.trim(), reportDepth, reportNotes.trim());
    setReportNotes('');
    setReportSent(true);
    setTimeout(() => setReportSent(false), 3500);
  };

  const handleShareSos = async () => {
    const sosText = `HYDROALERT SOS: ${persona.name} (${persona.vehicleModel}) needs assistance near Sector 14, Gurugram. Current Sector 14 Market Dip sensor depth: ${depth.toFixed(1)} cm (${status}).`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'HydroAlert Emergency SOS',
          text: sosText
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(sosText);
      }
      setSosCopied(true);
      setTimeout(() => setSosCopied(false), 3000);
    } catch {
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(sosText);
          setSosCopied(true);
          setTimeout(() => setSosCopied(false), 3000);
        } catch {
          // Ignore clipboard permission errors
        }
      }
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 text-slate-100 flex flex-col">
      {/* Native Full-Width Mobile App Top Bar */}
      <header className="sticky top-0 z-30 px-4 h-14 bg-slate-950/95 backdrop-blur-md border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <HydroAlertLogo size={30} className="shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-bold text-white tracking-tight truncate">
              HydroAlert
            </div>
            <div className="text-[11px] text-slate-400 truncate">Sector 14 &middot; Mobile</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute Buzzer' : 'Mute Buzzer'}
            className={`p-2 rounded-lg border min-w-[40px] min-h-[40px] flex items-center justify-center ${
              isMuted
                ? 'border-slate-800 bg-slate-900 text-slate-400'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onOpenBlynkConfig}
            className={`px-2.5 py-2 text-xs font-semibold rounded-lg border flex items-center gap-1 min-h-[40px] ${
              isBlynkConnected
                ? 'bg-emerald-950 border-emerald-500/40 text-emerald-400'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isBlynkConnected ? 'Live' : 'Blynk'}</span>
          </button>

          <button
            onClick={() => setShowQuickMenu(prev => !prev)}
            aria-label="Open System Menu"
            className="p-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
          >
            {showQuickMenu ? <X className="w-4 h-4" /> : <Info className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Quick Info Menu */}
      <AnimatePresence>
        {showQuickMenu && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="bg-slate-900 border-b border-slate-800 px-4 overflow-hidden text-xs z-20"
          >
            <div className="py-3 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setShowQuickMenu(false);
                  onOpenRoutePlanner();
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-slate-950 border border-slate-800 text-left text-slate-200 flex items-center justify-between"
              >
                <span className="flex items-center gap-2 font-medium">
                  <Navigation className="w-4 h-4 text-cyan-400" />
                  Switch Commuter / Vehicle
                </span>
                <span className="text-[11px] text-cyan-400 truncate max-w-[120px]">{persona.name}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowQuickMenu(false);
                  onReplayIntro();
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-slate-950 border border-slate-800 text-left text-slate-200 flex items-center gap-2 font-medium"
              >
                <RotateCcw className="w-4 h-4 text-cyan-400" />
                <span>Replay HydroAlert Intro</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable Mobile Content */}
      <main className="flex-1 overflow-y-auto px-4 py-4 pb-24">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="tab-home"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
            {/* Atmospheric Weather & Flood Hero Card (Mobile Reference Style) */}
            <div className={`relative overflow-hidden p-4 rounded-2xl border backdrop-blur-xl transition-all ${
              isVehicleAtRisk || status === 'HAZARD'
                ? 'bg-gradient-to-br from-[#090d16] via-[#131929] to-rose-950/50 border-rose-500/40'
                : status === 'CAUTION'
                ? 'bg-gradient-to-br from-[#090d16] via-[#111827] to-amber-950/40 border-amber-500/35'
                : 'bg-gradient-to-br from-[#090d16] via-[#0f172a] to-emerald-950/40 border-emerald-500/35'
            }`}>
              {/* Ambient atmospheric glow */}
              <div
                aria-hidden="true"
                className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl pointer-events-none"
                style={{
                  background:
                    isVehicleAtRisk || status === 'HAZARD'
                      ? 'rgba(244, 63, 94, 0.22)'
                      : status === 'CAUTION'
                      ? 'rgba(245, 158, 11, 0.18)'
                      : 'rgba(16, 185, 129, 0.2)'
                }}
              />

              {/* Subtle rain streaks when Hazard/Caution or Raining */}
              {(status !== 'SAFE' || weather.isRaining) && (
                <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none opacity-35">
                  {[16, 38, 62, 82].map((leftPct, idx) => (
                    <span
                      key={leftPct}
                      className="absolute top-0 w-[1px] h-8 bg-gradient-to-b from-transparent via-cyan-300/70 to-transparent animate-hydro-rain"
                      style={{ left: `${leftPct}%`, animationDelay: `${idx * 0.28}s` }}
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isVehicleAtRisk || status === 'HAZARD'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
                      : status === 'CAUTION'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  }`}>
                    {isVehicleAtRisk
                      ? 'VEHICLE AT RISK'
                      : status === 'HAZARD'
                      ? 'ROAD SUBMERGED'
                      : status === 'CAUTION'
                      ? 'PUDDLES ON ROAD'
                      : 'ROAD SAFE'}
                  </span>
                  <span className="text-[11px] text-slate-300 flex items-center gap-1 font-mono">
                    {weather.isRaining ? (
                      <CloudRain className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>
                      {weather.temperatureC !== null ? `${Math.round(weather.temperatureC)}°C` : 'Sec 14'}
                    </span>
                  </span>
                </div>

                {/* Big Hero Readout */}
                <div className="flex items-end justify-between gap-3 mb-2">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-light tracking-tight text-white tabular-nums leading-none">
                        {depth.toFixed(1)}
                      </span>
                      <span className="text-sm text-slate-400 font-medium">cm</span>
                    </div>
                    <h2 className="text-sm font-bold text-white mt-1.5">
                      {isVehicleAtRisk
                        ? `Avoid Sector 14 Market (${persona.vehicleModel})`
                        : status === 'HAZARD'
                        ? 'Sector 14 Market Dip Flooded (>7cm)'
                        : status === 'CAUTION'
                        ? 'Water Gathering at Market Dip'
                        : 'Sector 14 Arterial Roads Clear'}
                    </h2>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-3">
                  {isVehicleAtRisk
                    ? `Depth (${depth.toFixed(1)} cm) exceeds your ${persona.vehicleModel} tailpipe limit (${clearanceLimit.toFixed(1)} cm). Divert via Old Delhi Road elevated bypass.`
                    : status === 'HAZARD'
                    ? `Two-wheelers face hydro-lock (>7cm). Your ${persona.vehicleModel} has ${clearanceLimit.toFixed(1)} cm clearance—drive slow or use Old Delhi Road bypass.`
                    : status === 'CAUTION'
                    ? `Depth is ${depth.toFixed(1)} cm. Maintain steady throttle and avoid sudden braking in puddles.`
                    : `Water depth is ${depth.toFixed(1)} cm (<3cm). All school and office routes in Sector 14 are open.`}
                </p>

                {/* 2-Column Frosted Metric Tiles (Mobile Reference Style) */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className="bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2">
                    <div className="text-[10px] text-slate-400">Sec 14 Rain</div>
                    <div className="text-sm font-bold font-mono text-white tabular-nums mt-0.5">
                      {weather.rainMmHr !== null ? `${weather.rainMmHr.toFixed(1)} mm/h` : '--'}
                    </div>
                    <div className="text-[10px] text-cyan-300 truncate">
                      {weather.conditionLabel}
                      {weather.rainProbabilityPct !== null ? ` · ${weather.rainProbabilityPct}%` : ''}
                    </div>
                  </div>
                  <div className="bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2">
                    <div className="text-[10px] text-slate-400">Exhaust Clearance</div>
                    <div className="text-sm font-bold font-mono text-white tabular-nums mt-0.5">
                      {clearanceLimit.toFixed(0)}.0 cm
                    </div>
                    <div className={`text-[10px] truncate ${isVehicleAtRisk ? 'text-rose-300' : 'text-emerald-300'}`}>
                      {isVehicleAtRisk ? 'Exceeded limit' : `${Math.max(0, clearanceLimit - depth).toFixed(1)} cm margin`}
                    </div>
                  </div>
                </div>

                {/* Commuter Morning Route Trigger */}
                <button
                  type="button"
                  onClick={onOpenRoutePlanner}
                  className="w-full text-left bg-white/[0.04] hover:bg-white/[0.08] p-2.5 rounded-xl border border-white/10 flex items-center gap-2.5 mb-3 active:scale-[0.99] transition-all"
                >
                  {persona.avatarUrl ? (
                    <img
                      src={persona.avatarUrl}
                      alt={persona.name}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-xs font-bold text-cyan-300 shrink-0">
                      {persona.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{persona.name}</span>
                      <span className="text-[11px] text-cyan-300 underline font-medium shrink-0">Switch</span>
                    </div>
                    <div className="text-[11px] text-slate-300 truncate flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3 shrink-0 text-cyan-400" />
                      <span className="truncate">{persona.vehicleModel} &middot; {activeRouteName}</span>
                    </div>
                  </div>
                </button>

                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setActiveTab('detour')}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 min-h-[44px] ${
                      isVehicleAtRisk || status === 'HAZARD'
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    }`}
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{isVehicleAtRisk || status === 'HAZARD' ? 'Show Safe Detour (+4 min)' : 'View Safe Route Map'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={speakMobileAlert}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-cyan-300 flex items-center justify-center gap-1.5 min-h-[44px]"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Hear Voice Commuter Alert</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Visual Vehicle Submersion Graphic */}
            <VehicleClearanceGraphic
              vehicleCategory={persona.vehicle}
              vehicleModel={persona.vehicleModel}
              currentDepthCm={depth}
              clearanceLimitCm={clearanceLimit}
              status={status}
            />

            {/* Hardware Breadboard LED Mirror */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-semibold text-slate-200">ESP8266 Hardware Mirror</span>
                <span className="font-mono text-[11px] text-slate-400">Node 1</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                <div className={`p-2 rounded-lg border ${status === 'SAFE' ? 'bg-emerald-950 border-emerald-500 text-emerald-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <div className={`w-3 h-3 mx-auto rounded-full mb-1 ${status === 'SAFE' ? 'bg-emerald-400' : 'bg-emerald-950'}`} />
                  Green
                </div>
                <div className={`p-2 rounded-lg border ${status === 'CAUTION' ? 'bg-amber-950 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <div className={`w-3 h-3 mx-auto rounded-full mb-1 ${status === 'CAUTION' ? 'bg-amber-400' : 'bg-amber-950'}`} />
                  Yellow
                </div>
                <div className={`p-2 rounded-lg border ${status === 'HAZARD' ? 'bg-rose-950 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}>
                  <div className={`w-3 h-3 mx-auto rounded-full mb-1 ${status === 'HAZARD' ? 'bg-rose-400' : 'bg-rose-950'}`} />
                  Red
                </div>
                <button
                  type="button"
                  onClick={onTestBuzzer}
                  className={`p-2 rounded-lg border ${telemetry.buzzerActive ? 'bg-rose-950 border-rose-500 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                >
                  <Volume2 className="w-3.5 h-3.5 mx-auto mb-1" />
                  Buzzer
                </button>
              </div>
            </div>

            {/* Mobile Quick Test Slider */}
            <div className="bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-300 font-medium">Simulate Sensor Depth:</span>
                <span className="font-mono font-bold text-cyan-400 tabular-nums">{depth.toFixed(1)} cm</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="15.0"
                step="0.2"
                value={depth}
                onChange={(e) => onSetDepth(parseFloat(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1.5">
                <span>0cm</span>
                <span className="text-amber-400">3cm</span>
                <span className="text-rose-400">7cm</span>
                <span>15cm</span>
              </div>
            </div>
            </motion.div>
          )}

          {activeTab === 'detour' && (
            <motion.div
              key="tab-detour"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Safe Bypass Navigation
              </h2>
              <button
                onClick={() => setActiveTab('home')}
                className="text-xs text-cyan-400 font-medium px-2 py-1"
              >
                Back
              </button>
            </div>

            <div className="p-3.5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs">
              <div className="font-bold text-emerald-300 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Recommended Safe Corridor
              </div>
              <p className="text-slate-200 leading-relaxed">
                Old Delhi Road Elevated Route &middot; 224.8m ASL (Completely clear for {persona.vehicleModel}).
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  1
                </span>
                <div>
                  <div className="font-semibold text-white">Exit Sector 14 Gate 2</div>
                  <div className="text-slate-400 mt-0.5">Avoid turning towards the main market depression ({depth.toFixed(1)} cm).</div>
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  2
                </span>
                <div>
                  <div className="font-semibold text-white">Merge onto Old Delhi Road</div>
                  <div className="text-slate-400 mt-0.5">Elevated corridor; smooth asphalt with zero submerged potholes.</div>
                </div>
              </div>

              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-900 text-emerald-300 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                  3
                </span>
                <div>
                  <div className="font-semibold text-white">Continue Along {activeRouteName}</div>
                  <div className="text-slate-400 mt-0.5">Arrive safely (+4 min vs normal route).</div>
                </div>
              </div>
            </div>
            </motion.div>
          )}

          {activeTab === 'report' && (
            <motion.div
              key="tab-report"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Report Waterlogging to MCG
              </h2>
              <button
                onClick={() => setActiveTab('home')}
                className="text-xs text-cyan-400 font-medium px-2 py-1"
              >
                Back
              </button>
            </div>

            <form onSubmit={handleCitizenSubmit} className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-medium block mb-1.5">Your Location in Sector 14:</label>
                <input
                  type="text"
                  value={reportLocation}
                  onChange={(e) => setReportLocation(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="text-slate-300 font-medium block mb-1.5">Observed Depth:</label>
                <select
                  value={reportDepth}
                  onChange={(e) => setReportDepth(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Minor puddles (<3 cm)">Minor puddles (&lt;3 cm)</option>
                  <option value="Above ankle (3 - 7 cm)">Above ankle (3 - 7 cm)</option>
                  <option value="Exhaust level / Knee-deep (>7 cm)">Exhaust level / Knee-deep (&gt;7 cm)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 font-medium block mb-1.5">Hazard Note (Optional):</label>
                <input
                  type="text"
                  value={reportNotes}
                  onChange={(e) => setReportNotes(e.target.value)}
                  placeholder="e.g. Open manhole near corner, drain blocked"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                {reportSent ? <Check className="w-4 h-4" /> : null}
                <span>{reportSent ? 'Sent & Synced to MCG Audit Log' : 'Submit Live Report to MCG'}</span>
              </button>
            </form>

            {/* Recent Citizen Reports Synced with MCG */}
            {recentCitizenReports.length > 0 && (
              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-2.5 text-xs">
                <div className="font-semibold text-slate-200">Recent Community Reports</div>
                {recentCitizenReports.slice(0, 3).map((rep) => (
                  <div key={rep.id} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-semibold text-amber-300 truncate">{rep.action}</span>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">{rep.timestamp}</span>
                    </div>
                    <p className="text-[11px] text-slate-300">{rep.details}</p>
                  </div>
                ))}
              </div>
            )}
            </motion.div>
          )}

          {activeTab === 'sos' && (
            <motion.div
              key="tab-sos"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Flood SOS &amp; Dry Shelters
              </h2>
              <button
                onClick={() => setActiveTab('home')}
                className="text-xs text-cyan-400 font-medium px-2 py-1"
              >
                Back
              </button>
            </div>

            {/* One-tap Share Stranded Location */}
            <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="font-bold text-white text-sm">Stranded or Engine Stalled?</div>
              <p className="text-slate-200 leading-relaxed">
                Send your vehicle details ({persona.vehicleModel}) and live Sector 14 water depth ({depth.toFixed(1)} cm) to family or rescue contacts.
              </p>
              <button
                type="button"
                onClick={handleShareSos}
                className="w-full py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center justify-center gap-2 min-h-[44px]"
              >
                {sosCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{sosCopied ? 'SOS Alert Copied / Ready to Send' : 'Share Flood SOS Alert'}</span>
              </button>
            </div>

            {/* Emergency Helplines */}
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2.5 text-xs">
              <div className="font-semibold text-white">Gurugram Emergency Helplines</div>
              <a
                href="tel:1095"
                className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between min-h-[44px]"
              >
                <div>
                  <div className="font-semibold text-slate-200">Gurugram Traffic Police</div>
                  <div className="text-[11px] text-slate-400">Waterlogged road towing &amp; traffic diversion</div>
                </div>
                <span className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-300 font-mono font-bold flex items-center gap-1">
                  <PhoneCall className="w-3 h-3" /> 1095
                </span>
              </a>

              <a
                href="tel:18001801817"
                className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between min-h-[44px]"
              >
                <div>
                  <div className="font-semibold text-slate-200">MCG Flood Control Room</div>
                  <div className="text-[11px] text-slate-400">Sector 14 drain pump dispatch</div>
                </div>
                <span className="px-2.5 py-1 rounded bg-cyan-950 text-cyan-300 font-mono font-bold flex items-center gap-1">
                  <PhoneCall className="w-3 h-3" /> 1800-180-1817
                </span>
              </a>

              <a
                href="tel:112"
                className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between min-h-[44px]"
              >
                <div>
                  <div className="font-semibold text-slate-200">National Emergency Helpline</div>
                  <div className="text-[11px] text-slate-400">Police, Medical &amp; Disaster Rescue</div>
                </div>
                <span className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 font-mono font-bold flex items-center gap-1">
                  <PhoneCall className="w-3 h-3" /> 112
                </span>
              </a>
            </div>

            {/* Nearest Elevated Dry Shelters */}
            <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="font-semibold text-white">Nearest Elevated Dry Spots (Sector 14)</div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-emerald-300">Old Delhi Road Elevated Stretch</div>
                <div className="text-[11px] text-slate-400">224.8m ASL &middot; Dry safe waiting corridor</div>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-emerald-300">HUDA Community Centre Upper Plinth</div>
                <div className="text-[11px] text-slate-400">Elevated parking for two-wheelers</div>
              </div>
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Frosted Glass Pill Bottom Dock */}
      <nav className="fixed bottom-3 left-3 right-3 z-30 h-15 bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl px-2 flex items-center justify-around text-xs text-slate-400 shadow-2xl">
        {[
          { id: 'home' as const, label: 'Safety', Icon: Clock, activeText: 'text-cyan-300' },
          { id: 'detour' as const, label: 'Detour', Icon: Navigation, activeText: 'text-cyan-300' },
          { id: 'report' as const, label: 'Report', Icon: MapPin, activeText: 'text-cyan-300' },
          { id: 'sos' as const, label: 'SOS', Icon: AlertTriangle, activeText: 'text-rose-300' }
        ].map(({ id, label, Icon, activeText }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 px-4 py-1.5 rounded-xl min-w-[64px] min-h-[44px] transition-colors ${
                isActive ? activeText : id === 'sos' ? 'text-rose-400/75 hover:text-rose-300' : 'hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileDockPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-xl border ${
                    id === 'sos'
                      ? 'bg-rose-500/15 border-rose-500/30'
                      : 'bg-white/[0.08] border-white/15'
                  }`}
                />
              )}
              <Icon className="w-4 h-4 relative z-10" />
              <span className="text-[11px] font-semibold relative z-10">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
