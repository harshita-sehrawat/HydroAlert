import React, { useState } from 'react';
import { WaterLevelStatus } from '../types';
import { Layers, Cpu, Waves, ExternalLink } from 'lucide-react';

interface EmbeddedHardwareTwinProps {
  depthCm: number;
  tankHeight: number;
  status: WaterLevelStatus;
  buzzerActive: boolean;
}

type TwinStage = 'components' | 'assembled' | 'tank';

export const EmbeddedHardwareTwin: React.FC<EmbeddedHardwareTwinProps> = ({
  depthCm,
  tankHeight,
  status,
  buzzerActive
}) => {
  const [stage, setStage] = useState<TwinStage>('assembled');

  const fillPct = Math.min(100, Math.max(0, (depthCm / tankHeight) * 100));
  const airGapCm = Math.max(0, tankHeight - depthCm);
  const echoUs = Math.round((airGapCm * 2) / 0.0343);

  const ledColor =
    status === 'HAZARD'
      ? '#f43f5e'
      : status === 'CAUTION'
      ? '#f59e0b'
      : '#10b981';

  const waterFillTop =
    status === 'HAZARD'
      ? '#fb7185'
      : status === 'CAUTION'
      ? '#fbbf24'
      : '#38bdf8';

  const waterFillBottom =
    status === 'HAZARD'
      ? '#881337'
      : status === 'CAUTION'
      ? '#78350f'
      : '#0c4a6e';

  const waterSurfaceY = 176 - (fillPct / 100) * 102;

  return (
    <div className="w-full flex flex-col">
      {/* Stage Selector Pills */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="inline-flex bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setStage('components')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-colors ${
              stage === 'components'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>1. Parts</span>
          </button>
          <button
            type="button"
            onClick={() => setStage('assembled')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-colors ${
              stage === 'assembled'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="w-3 h-3" />
            <span>2. Assembled</span>
          </button>
          <button
            type="button"
            onClick={() => setStage('tank')}
            className={`px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-colors ${
              stage === 'tank'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Waves className="w-3 h-3" />
            <span>3. Drain Sensor</span>
          </button>
        </div>

        <a
          href="/circuit-model.html"
          className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 shrink-0"
        >
          <span>Full Studio</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Studio Visual Viewport */}
      <div className="relative h-64 w-full rounded-xl bg-[#07090f] border border-slate-800/90 overflow-hidden flex items-center justify-center">
        {/* Subtle studio radial glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              stage === 'tank'
                ? 'radial-gradient(circle at 50% 60%, rgba(56,189,248,0.12), transparent 65%)'
                : 'radial-gradient(circle at 50% 45%, rgba(34,211,238,0.10), transparent 65%)'
          }}
        />

        {/* Watermark label */}
        <span
          aria-hidden="true"
          className="absolute bottom-2 right-3 text-2xl font-extrabold tracking-tight text-white/[0.04] select-none pointer-events-none"
        >
          {stage === 'components'
            ? 'components'
            : stage === 'assembled'
            ? 'esp8266'
            : 'drain node'}
        </span>

        {stage === 'components' && (
          <svg viewBox="0 0 320 210" className="w-full h-full relative z-10">
            {/* Exploded Hardware Modules */}
            {/* ESP8266 NodeMCU */}
            <g transform="translate(24, 24)">
              <rect x="0" y="0" width="96" height="58" rx="6" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.45" />
              <rect x="8" y="10" width="32" height="38" rx="3" fill="#94a3b8" />
              <rect x="48" y="16" width="38" height="26" rx="2" fill="#1e293b" />
              <circle cx="84" cy="10" r="2.5" fill="#38bdf8" />
              <text x="48" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">
                ESP8266 NodeMCU
              </text>
            </g>

            {/* HC-SR04 Ultrasonic */}
            <g transform="translate(178, 24)">
              <rect x="0" y="0" width="114" height="58" rx="6" fill="#1d4ed8" fillOpacity="0.85" stroke="#60a5fa" strokeOpacity="0.55" />
              <circle cx="30" cy="29" r="15" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5" />
              <circle cx="30" cy="29" r="8" fill="#0f172a" />
              <circle cx="84" cy="29" r="15" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5" />
              <circle cx="84" cy="29" r="8" fill="#0f172a" />
              <text x="57" y="21" textAnchor="middle" fill="#eff6ff" fontSize="7" fontFamily="monospace" fontWeight="700">
                HC-SR04
              </text>
              <text x="57" y="72" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">
                Ultrasonic Sensor
              </text>
            </g>

            {/* 400-Pin Breadboard */}
            <g transform="translate(26, 122)">
              <rect x="0" y="0" width="136" height="56" rx="5" fill="#e2e8f0" stroke="#94a3b8" />
              <line x1="8" y1="8" x2="128" y2="8" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.7" />
              <line x1="8" y1="48" x2="128" y2="48" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.7" />
              <rect x="6" y="25" width="124" height="6" fill="#cbd5e1" />
              <text x="68" y="70" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">
                400-Pin Breadboard
              </text>
            </g>

            {/* LEDs + 5V Buzzer */}
            <g transform="translate(186, 122)">
              <rect x="0" y="0" width="106" height="56" rx="6" fill="#0f172a" stroke="#334155" />
              <circle cx="22" cy="24" r="6" fill="#10b981" fillOpacity={status === 'SAFE' ? 1 : 0.35} />
              <circle cx="42" cy="24" r="6" fill="#f59e0b" fillOpacity={status === 'CAUTION' ? 1 : 0.35} />
              <circle cx="62" cy="24" r="6" fill="#f43f5e" fillOpacity={status === 'HAZARD' ? 1 : 0.35} />
              <circle cx="86" cy="24" r="9" fill="#020617" stroke={buzzerActive ? '#f43f5e' : '#475569'} strokeWidth="1.5" />
              <circle cx="86" cy="24" r="2.5" fill={buzzerActive ? '#fb7185' : '#64748b'} />
              <text x="53" y="45" textAnchor="middle" fill="#94a3b8" fontSize="8" fontFamily="monospace">
                G/Y/R LEDs + Buzzer
              </text>
              <text x="53" y="70" textAnchor="middle" fill="#cbd5e1" fontSize="9" fontWeight="600">
                Alert Actuators
              </text>
            </g>
          </svg>
        )}

        {stage === 'assembled' && (
          <svg viewBox="0 0 320 210" className="w-full h-full relative z-10">
            {/* Breadboard Base */}
            <rect x="34" y="48" width="252" height="122" rx="8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
            <line x1="46" y1="60" x2="274" y2="60" stroke="#ef4444" strokeWidth="1.8" strokeOpacity="0.7" />
            <line x1="46" y1="158" x2="274" y2="158" stroke="#2563eb" strokeWidth="1.8" strokeOpacity="0.7" />
            <rect x="40" y="105" width="240" height="8" fill="#cbd5e1" />

            {/* Jumper Wires */}
            <path d="M98,92 C98,74 166,74 166,90" fill="none" stroke="#38bdf8" strokeWidth="2.2" />
            <path d="M108,128 C108,148 182,148 182,124" fill="none" stroke="#f59e0b" strokeWidth="2.2" />
            <path d="M118,128 C118,154 242,154 242,130" fill="none" stroke="#f43f5e" strokeWidth="2.2" />

            {/* Mounted ESP8266 */}
            <g transform="translate(52, 74)">
              <rect x="0" y="0" width="90" height="68" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
              <rect x="8" y="12" width="28" height="44" rx="2" fill="#94a3b8" />
              <rect x="44" y="16" width="38" height="36" rx="2" fill="#1e293b" />
              <text x="63" y="37" textAnchor="middle" fill="#7dd3fc" fontSize="7" fontFamily="monospace" fontWeight="700">
                ESP8266
              </text>
              <circle cx="80" cy="8" r="3" fill={ledColor} />
            </g>

            {/* Mounted HC-SR04 Top */}
            <g transform="translate(154, 18)">
              <rect x="0" y="0" width="66" height="34" rx="4" fill="#1d4ed8" stroke="#60a5fa" />
              <circle cx="17" cy="17" r="9" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <circle cx="17" cy="17" r="4" fill="#0f172a" />
              <circle cx="49" cy="17" r="9" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
              <circle cx="49" cy="17" r="4" fill="#0f172a" />
            </g>

            {/* Mounted LEDs & Buzzer */}
            <circle cx="176" cy="94" r="6" fill={status === 'SAFE' ? '#10b981' : '#064e3b'} stroke="#334155" />
            <circle cx="198" cy="94" r="6" fill={status === 'CAUTION' ? '#f59e0b' : '#451a03'} stroke="#334155" />
            <circle cx="220" cy="94" r="6" fill={status === 'HAZARD' ? '#f43f5e' : '#4c0519'} stroke="#334155" />

            <g transform="translate(232, 110)">
              <circle cx="16" cy="16" r="14" fill="#090d16" stroke={buzzerActive ? '#f43f5e' : '#475569'} strokeWidth="2" />
              <circle cx="16" cy="16" r="4" fill={buzzerActive ? '#fb7185' : '#64748b'} />
            </g>

            {/* Live Status Pill */}
            <rect x="92" y="178" width="136" height="20" rx="10" fill="#0f172a" stroke="#1e293b" />
            <circle cx="106" cy="188" r="3.5" fill={ledColor} />
            <text x="166" y="191.5" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontFamily="monospace">
              V0: {depthCm.toFixed(1)}cm · {status}
            </text>
          </svg>
        )}

        {stage === 'tank' && (
          <svg viewBox="0 0 320 210" className="w-full h-full relative z-10">
            <defs>
              <linearGradient id="twinWaterGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={waterFillTop} stopOpacity="0.72" />
                <stop offset="100%" stopColor={waterFillBottom} stopOpacity="0.92" />
              </linearGradient>
              <clipPath id="twinTankClip">
                <rect x="92" y="70" width="136" height="106" rx="6" />
              </clipPath>
            </defs>

            {/* Pole + Mounted Node */}
            <rect x="242" y="34" width="6" height="148" rx="3" fill="#334155" />
            <rect x="224" y="54" width="38" height="26" rx="4" fill="#0f172a" stroke="#38bdf8" strokeOpacity="0.6" />
            <circle cx="234" cy="67" r="3.5" fill={ledColor} />
            <text x="247" y="69" textAnchor="middle" fill="#94a3b8" fontSize="6.5" fontFamily="monospace">
              NODE
            </text>

            {/* Mounted Top Sensor over Tank */}
            <line x1="160" y1="34" x2="245" y2="34" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            <rect x="134" y="28" width="52" height="22" rx="4" fill="#1d4ed8" stroke="#60a5fa" />
            <circle cx="147" cy="39" r="5" fill="#e2e8f0" />
            <circle cx="173" cy="39" r="5" fill="#e2e8f0" />

            {/* Acoustic pulse arcs */}
            <path d="M148,54 Q160,60 172,54" fill="none" stroke="#38bdf8" strokeWidth="1.3" strokeOpacity="0.7" />
            <path d="M143,62 Q160,69 177,62" fill="none" stroke="#38bdf8" strokeWidth="1.1" strokeOpacity="0.4" />

            {/* Acrylic Drain Tank */}
            <g clipPath="url(#twinTankClip)">
              <rect x="92" y="70" width="136" height="106" fill="#0b1220" />
              {fillPct > 0.5 && (
                <rect
                  x="92"
                  y={waterSurfaceY}
                  width="136"
                  height={176 - waterSurfaceY}
                  fill="url(#twinWaterGrad)"
                  style={{ transition: 'y 0.45s ease, height 0.45s ease' }}
                />
              )}
              {fillPct > 0.5 && (
                <line
                  x1="92"
                  y1={waterSurfaceY}
                  x2="228"
                  y2={waterSurfaceY}
                  stroke="#e0f2fe"
                  strokeWidth="1.5"
                  strokeOpacity="0.7"
                />
              )}
            </g>

            {/* Tank Frame */}
            <rect x="92" y="70" width="136" height="106" rx="6" fill="none" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.8" />

            {/* Scale Labels */}
            <line x1="92" y1="140" x2="228" y2="140" stroke="#f43f5e" strokeDasharray="3 3" strokeOpacity="0.55" />
            <text x="86" y="143" textAnchor="end" fill="#fb7185" fontSize="8" fontFamily="monospace">
              7cm
            </text>
            <text x="160" y="195" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace" fontWeight="700">
              {depthCm.toFixed(1)} cm · Echo {echoUs} µs
            </text>
          </svg>
        )}
      </div>

      {/* Synced bottom caption */}
      <div className="mt-3 text-center">
        <span className="text-xs text-slate-400">
          Live Hardware Twin · <span className="font-mono font-semibold text-slate-200">{depthCm.toFixed(1)} cm</span>{' '}
          ({echoUs} &mu;s echo)
        </span>
      </div>
    </div>
  );
};
