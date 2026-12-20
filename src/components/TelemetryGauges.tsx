import React, { useState } from 'react';
import { TelemetryData, WaterLevelStatus } from '../types';
import { Cpu, Wifi, Activity, Sliders, Droplets, Gauge } from 'lucide-react';
import { EmbeddedHardwareTwin } from './EmbeddedHardwareTwin';

interface TelemetryGaugesProps {
  telemetry: TelemetryData;
  status: WaterLevelStatus;
  onSetDepth: (depth: number) => void;
  realisticNoise: boolean;
  onToggleNoise: () => void;
  onSelectPreset: (depth: number) => void;
  tankHeight: number;
}

export const TelemetryGauges: React.FC<TelemetryGaugesProps> = ({
  telemetry,
  status,
  onSetDepth,
  realisticNoise,
  onToggleNoise,
  onSelectPreset,
  tankHeight
}) => {
  const [benchMode, setBenchMode] = useState<'tank' | 'hardware'>('tank');

  const depth = telemetry.currentDepthCm;
  const percentage = Math.min(100, Math.max(0, (depth / tankHeight) * 100));
  const airGapCm = Math.max(0, tankHeight - depth);
  // Time of flight: (distance * 2) / speed of sound (0.0343 cm/us)
  const timeOfFlightUs = Math.round((airGapCm * 2) / 0.0343);

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 lg:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              IoT Sensor Telemetry &amp; Hardware Test Bench
            </h3>
            <span className="text-xs bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded">
              ESP8266 + HC-SR04
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time ultrasonic ranging inside acrylic test tank &middot; Live Hardware Twin &amp; Blynk mapping
          </p>
        </div>

        {/* Hardware Status Strip */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-emerald-400" />
            <span className="tabular-nums">-58 dBm (Gurugram_IoT)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>3.3V Logic Rail</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Toggleable Acrylic Water Tank OR 3-Stage ESP8266 Hardware Twin (5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center justify-between bg-[#080c15] rounded-2xl border border-slate-800/90 p-5 relative overflow-hidden">
          {/* Mode Switcher Header */}
          <div className="w-full flex items-center justify-between gap-2 mb-4">
            <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setBenchMode('tank')}
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  benchMode === 'tank'
                    ? 'bg-slate-800 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Live Tank
              </button>
              <button
                type="button"
                onClick={() => setBenchMode('hardware')}
                className={`px-3 py-1 rounded-md font-semibold transition-colors flex items-center gap-1.5 ${
                  benchMode === 'hardware'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-cyan-300'
                }`}
              >
                <Cpu className="w-3.5 h-3.5" />
                <span>ESP8266 Assembly</span>
              </button>
            </div>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {tankHeight} cm Scale
            </span>
          </div>

          {benchMode === 'hardware' ? (
            <EmbeddedHardwareTwin
              depthCm={depth}
              tankHeight={tankHeight}
              status={status}
              buzzerActive={telemetry.buzzerActive}
            />
          ) : (
            <>
              {/* Ultrasonic Sensor Representation (HC-SR04) */}
              <div className="relative z-10 flex flex-col items-center mb-1">
                <div className="bg-blue-600/90 border border-blue-400/50 rounded px-3 py-1 flex items-center gap-3 shadow-md shadow-blue-900/30">
                  <div className="w-4 h-4 rounded-full bg-slate-300 border-2 border-slate-700 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-white tracking-wider">HC-SR04</span>
                  <div className="w-4 h-4 rounded-full bg-slate-300 border-2 border-slate-700 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
                  </div>
                </div>
                <div className="flex gap-4 text-cyan-400/40 text-[9px] font-mono mt-0.5 animate-pulse">
                  <span>▼ TRIG</span>
                  <span>ECHO ▲</span>
                </div>
              </div>

              {/* Transparent Acrylic Tank Cylinder */}
              <div className="w-48 h-60 border-2 border-cyan-500/40 rounded-b-xl relative bg-slate-900/40 backdrop-blur-sm overflow-hidden flex flex-col justify-end shadow-inner">
                {/* Height Tick Scale on Tank Wall */}
                <div className="absolute top-0 right-2 bottom-0 flex flex-col justify-between py-1 text-[9px] font-mono text-slate-400 select-none pointer-events-none z-20">
                  <span className="flex items-center gap-1">20cm <span className="w-2 h-px bg-slate-600 inline-block"></span></span>
                  <span className="flex items-center gap-1">15cm <span className="w-2 h-px bg-slate-600 inline-block"></span></span>
                  <span className="flex items-center gap-1 text-rose-400 font-bold">
                    7cm <span className="w-3 h-px bg-rose-500 inline-block"></span>
                  </span>
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    3cm <span className="w-3 h-px bg-amber-500 inline-block"></span>
                  </span>
                  <span className="flex items-center gap-1">0cm <span className="w-2 h-px bg-slate-600 inline-block"></span></span>
                </div>

                {/* Threshold guide lines inside tank */}
                <div className="absolute bottom-[35%] left-0 right-0 border-b border-dashed border-rose-500/60 z-10 pointer-events-none">
                  <span className="absolute left-2 -top-3 text-[9px] text-rose-400 font-mono">7cm Hazard Limit</span>
                </div>
                <div className="absolute bottom-[15%] left-0 right-0 border-b border-dashed border-amber-500/50 z-10 pointer-events-none">
                  <span className="absolute left-2 -top-3 text-[9px] text-amber-400 font-mono">3cm Caution Limit</span>
                </div>

                {/* Water Column with dynamic height */}
                <div
                  className={`w-full transition-[height] duration-500 ease-out relative ${
                    status === 'HAZARD'
                      ? 'bg-gradient-to-t from-rose-900/75 via-rose-700/60 to-rose-500/50'
                      : status === 'CAUTION'
                      ? 'bg-gradient-to-t from-amber-900/75 via-amber-700/60 to-amber-500/50'
                      : 'bg-gradient-to-t from-cyan-900/75 via-cyan-600/60 to-cyan-400/50'
                  }`}
                  style={{ height: `${percentage}%` }}
                >
                  {percentage > 1 && (
                    <div className="absolute -top-2 left-0 right-0 h-3 overflow-hidden pointer-events-none">
                      <svg
                        viewBox="0 0 200 12"
                        preserveAspectRatio="none"
                        className="w-[200%] h-full animate-hydro-wave"
                      >
                        <path
                          d="M0,6 Q25,1 50,6 T100,6 T150,6 T200,6 L200,12 L0,12 Z"
                          fill={
                            status === 'HAZARD'
                              ? '#fda4af'
                              : status === 'CAUTION'
                              ? '#fcd34d'
                              : '#67e8f9'
                          }
                          fillOpacity="0.55"
                        />
                      </svg>
                    </div>
                  )}

                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold font-mono text-white drop-shadow-md tabular-nums">
                      {depth.toFixed(1)} cm
                    </span>
                  </div>
                </div>
              </div>

              {/* Time of flight & sensor math info */}
              <div className="mt-3 text-center">
                <span className="text-xs text-slate-400">
                  Air Gap: <span className="font-mono font-semibold text-slate-200">{airGapCm.toFixed(1)} cm</span> &middot; Echo: <span className="font-mono font-semibold text-slate-200">{timeOfFlightUs} &mu;s</span>
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right Column: Breadboard LED Array, Live Slider & NWF Bento Range Gauges (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          {/* Section A: Physical Breadboard Hardware State */}
          <div className="bg-[#080c15] rounded-2xl border border-slate-800/90 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                Physical Breadboard Indicators
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                GPIO14 &middot; GPIO12 &middot; GPIO13 &middot; GPIO15
              </span>
            </div>

            <div className="grid grid-cols-4 gap-3 text-center">
              <div className={`p-2.5 rounded-xl border transition-all ${
                status === 'SAFE'
                  ? 'bg-emerald-950/60 border-emerald-500/60 shadow-lg shadow-emerald-900/30 ring-1 ring-emerald-500/50'
                  : 'bg-slate-900/50 border-slate-800 opacity-40'
              }`}>
                <div className={`w-4 h-4 mx-auto rounded-full mb-1.5 transition-all ${
                  status === 'SAFE'
                    ? 'bg-emerald-400 shadow-md shadow-emerald-400'
                    : 'bg-emerald-950 border border-emerald-800'
                }`} />
                <div className="text-xs font-bold text-white">Green LED</div>
                <div className="text-[10px] text-slate-400 font-mono">Safe &lt; 3cm</div>
              </div>

              <div className={`p-2.5 rounded-xl border transition-all ${
                status === 'CAUTION'
                  ? 'bg-amber-950/60 border-amber-500/60 shadow-lg shadow-amber-900/30 ring-1 ring-amber-500/50'
                  : 'bg-slate-900/50 border-slate-800 opacity-40'
              }`}>
                <div className={`w-4 h-4 mx-auto rounded-full mb-1.5 transition-all ${
                  status === 'CAUTION'
                    ? 'bg-amber-400 shadow-md shadow-amber-400'
                    : 'bg-amber-950 border border-amber-800'
                }`} />
                <div className="text-xs font-bold text-white">Yellow LED</div>
                <div className="text-[10px] text-slate-400 font-mono">Caution 3-7cm</div>
              </div>

              <div className={`p-2.5 rounded-xl border transition-all ${
                status === 'HAZARD'
                  ? 'bg-rose-950/60 border-rose-500/60 shadow-lg shadow-rose-900/30 ring-1 ring-rose-500/50'
                  : 'bg-slate-900/50 border-slate-800 opacity-40'
              }`}>
                <div className={`w-4 h-4 mx-auto rounded-full mb-1.5 transition-all ${
                  status === 'HAZARD'
                    ? 'bg-rose-500 shadow-md shadow-rose-500 animate-pulse'
                    : 'bg-rose-950 border border-rose-800'
                }`} />
                <div className="text-xs font-bold text-white">Red LED</div>
                <div className="text-[10px] text-slate-400 font-mono">Hazard &gt; 7cm</div>
              </div>

              <div className={`p-2.5 rounded-xl border transition-all ${
                telemetry.buzzerActive
                  ? 'bg-rose-950/60 border-rose-500/60 shadow-lg shadow-rose-900/30 ring-1 ring-rose-500/50'
                  : 'bg-slate-900/50 border-slate-800 opacity-40'
              }`}>
                <div className={`w-4 h-4 mx-auto rounded-full mb-1.5 transition-all ${
                  telemetry.buzzerActive
                    ? 'bg-rose-400 shadow-md shadow-rose-400 animate-ping'
                    : 'bg-slate-800 border border-slate-700'
                }`} />
                <div className="text-xs font-bold text-white">5V Buzzer</div>
                <div className="text-[10px] text-slate-400 font-mono">2.4kHz Siren</div>
              </div>
            </div>
          </div>

          {/* Section B: Evaluator Live Slider & Scenario Presets */}
          <div className="bg-[#080c15] rounded-2xl border border-slate-800/90 p-4">
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="depth-range" className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                Live Tank Water Depth Control (Evaluation Slider)
              </label>
              <span className="text-xs font-mono font-bold text-cyan-400 tabular-nums">
                {depth.toFixed(1)} cm / {tankHeight} cm
              </span>
            </div>

            <input
              id="depth-range"
              type="range"
              min="0.0"
              max={tankHeight}
              step="0.1"
              value={depth}
              onChange={(e) => onSetDepth(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 mb-3">
              <span>0.0 cm (Dry)</span>
              <span className="text-amber-400 font-medium">3.0 cm (Caution)</span>
              <span className="text-rose-400 font-medium">7.0 cm (Hazard)</span>
              <span>20.0 cm (Full)</span>
            </div>

            <div className="pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">Presentation Quick Presets:</span>
                <button
                  onClick={onToggleNoise}
                  className={`text-[11px] font-mono px-2 py-0.5 rounded transition-colors ${
                    realisticNoise
                      ? 'bg-cyan-950 border border-cyan-800 text-cyan-300'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {realisticNoise ? 'Ultrasonic Noise: ON' : 'Ultrasonic Noise: OFF'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => onSelectPreset(1.2)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors text-left"
                >
                  <div className="font-semibold text-emerald-400">Dry Baseline</div>
                  <div className="text-[10px] text-slate-400 font-mono">1.2 cm &middot; Safe</div>
                </button>
                <button
                  onClick={() => onSelectPreset(4.5)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors text-left"
                >
                  <div className="font-semibold text-amber-400">Moderate Rain</div>
                  <div className="text-[10px] text-slate-400 font-mono">4.5 cm &middot; Caution</div>
                </button>
                <button
                  onClick={() => onSelectPreset(8.8)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors text-left"
                >
                  <div className="font-semibold text-rose-400">Cloudburst</div>
                  <div className="text-[10px] text-slate-400 font-mono">8.8 cm &middot; Hazard</div>
                </button>
                <button
                  onClick={() => onSelectPreset(2.4)}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 rounded-lg transition-colors text-left"
                >
                  <div className="font-semibold text-cyan-400">Pump Receding</div>
                  <div className="text-[10px] text-slate-400 font-mono">2.4 cm &middot; Draining</div>
                </button>
              </div>
            </div>
          </div>

          {/* Section C: NWF-Style Bento Range Gauges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Gauge 1: Blynk Pin V0 Depth Range Track */}
            <div className="bg-[#080c15] border border-slate-800/90 rounded-2xl p-3.5">
              <div className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                <span>Depth (Pin V0)</span>
              </div>
              <div className="text-2xl font-light font-mono text-white tabular-nums leading-none mb-3">
                {depth.toFixed(1)} <span className="text-xs text-slate-400 font-sans">cm</span>
              </div>
              {/* Gradient range track with pointer */}
              <div className="relative h-1.5 rounded-full bg-slate-800 overflow-visible">
                <div
                  className="h-full rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #10b981 0%, #f59e0b 35%, #f43f5e 75%)'
                  }}
                />
                <div
                  className="absolute -top-1 w-2.5 h-3.5 -ml-1.5 flex items-center justify-center transition-all duration-300"
                  style={{ left: `${percentage}%` }}
                >
                  <span className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-b-[6px] border-b-white drop-shadow" />
                </div>
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                <span>0cm</span>
                <span>20cm</span>
              </div>
            </div>

            {/* Gauge 2: Segmented 5-Block Basin Capacity Meter */}
            <div className="bg-[#080c15] border border-slate-800/90 rounded-2xl p-3.5">
              <div className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                <span>Basin Volume</span>
              </div>
              <div className="text-2xl font-light font-mono text-white tabular-nums leading-none mb-2.5">
                {percentage.toFixed(0)} <span className="text-xs text-slate-400 font-sans">%</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 h-4">
                {[20, 40, 60, 80, 100].map((stepPct, idx) => {
                  const isLit = percentage >= stepPct - 12;
                  const blockGradient =
                    status === 'HAZARD'
                      ? 'from-rose-500 to-amber-400 shadow-[0_0_10px_rgba(244,63,94,0.35)]'
                      : status === 'CAUTION'
                      ? 'from-amber-500 to-yellow-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'from-emerald-500 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.3)]';
                  return (
                    <div
                      key={idx}
                      className={`rounded-md border transition-all duration-300 ${
                        isLit
                          ? `bg-gradient-to-t ${blockGradient} border-white/20`
                          : 'bg-slate-800/70 border-slate-700/60'
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                <span>0L</span>
                <span>4.5L Cap</span>
              </div>
            </div>

            {/* Gauge 3: MCG Drain Pump (V2) */}
            <div className="bg-[#080c15] border border-slate-800/90 rounded-2xl p-3.5">
              <div className="text-xs text-slate-400 mb-1 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>MCG Pump (V2)</span>
              </div>
              <div className={`text-xl font-bold font-mono tabular-nums leading-tight mb-3 ${
                telemetry.pumpActive ? 'text-emerald-400' : 'text-slate-400'
              }`}>
                {telemetry.pumpActive ? '850 L/m' : 'STANDBY'}
              </div>
              <div className="relative h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    telemetry.pumpActive
                      ? 'w-[85%] bg-gradient-to-r from-emerald-500 to-cyan-400'
                      : 'w-[12%] bg-slate-600'
                  }`}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                <span>{telemetry.pumpActive ? 'Active' : 'Idle'}</span>
                <span>Auto &gt;7cm</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
