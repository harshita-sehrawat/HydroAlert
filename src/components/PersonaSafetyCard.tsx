import React, { useState } from 'react';
import { PersonaProfile, WaterLevelStatus } from '../types';
import { Clock, ShieldCheck, Check, Send, AlertOctagon, Info } from 'lucide-react';
import { VehicleClearanceGraphic } from './VehicleClearanceGraphic';

interface PersonaSafetyCardProps {
  persona: PersonaProfile;
  currentDepthCm: number;
  status: WaterLevelStatus;
  onOpenRoutePlanner: () => void;
  activeRouteName?: string;
}

export const PersonaSafetyCard: React.FC<PersonaSafetyCardProps> = ({
  persona,
  currentDepthCm,
  status,
  onOpenRoutePlanner,
  activeRouteName
}) => {
  const [notificationSent, setNotificationSent] = useState(false);

  // Dynamic hydro-lock risk calculation based on active commuter's vehicle clearance
  const clearanceLimit = Math.max(1, persona.exhaustClearanceCm || 7.0);
  const cautionThreshold = Math.min(3.0, clearanceLimit * 0.5);
  const riskScore = Math.min(100, Math.round((currentDepthCm / (clearanceLimit * 1.15)) * 100));

  const getRiskLevel = () => {
    if (currentDepthCm < cautionThreshold) {
      return { label: 'MINIMAL RISK', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', tier: 'SAFE' as const };
    }
    if (currentDepthCm < clearanceLimit) {
      return { label: 'MODERATE RISK', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30', tier: 'CAUTION' as const };
    }
    return { label: 'CRITICAL HYDRO-LOCK HAZARD', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/30', tier: 'HAZARD' as const };
  };

  const risk = getRiskLevel();
  const isVehicleAtRisk = currentDepthCm >= clearanceLimit;
  const firstName = persona.name.split(' ')[0] || persona.name;

  const handleSendAlert = () => {
    setNotificationSent(true);
    setTimeout(() => setNotificationSent(false), 4000);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              PSDT Empathy Link: Commuter Safety Profile
            </h3>
            <span className="text-xs bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded">
              Human-Centered Design
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time route assessment tailored for working mothers and two-wheeler riders
          </p>
        </div>

        {/* Departure Window Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 rounded-lg border border-slate-800 text-xs text-slate-300 font-mono">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>Commute Window: <strong className="text-white">{persona.departureTime}</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Persona Portrait & Story (4 cols) */}
        <div className="lg:col-span-4 bg-slate-950/70 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3.5 mb-4">
              <div className="relative">
                {persona.avatarUrl ? (
                  <img
                    src={persona.avatarUrl}
                    alt={persona.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover border-2 border-slate-700 shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-cyan-950 border-2 border-cyan-700/60 flex items-center justify-center text-lg font-bold text-cyan-300 shadow-md">
                    {persona.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="absolute -bottom-1 -right-1 bg-cyan-600 text-white p-0.5 rounded-full ring-2 ring-slate-950">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              </div>
              <div>
                <h4 className="text-base font-bold text-white">{persona.name}</h4>
                <div className="text-xs text-slate-400">{persona.role}</div>
                <div className="text-[11px] text-cyan-400 font-medium mt-0.5">{persona.location}</div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300 mb-4 bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Commute Vehicle:</span>
                <span className="font-semibold text-white">{persona.vehicleModel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pillion Passenger:</span>
                <span className="font-semibold text-white">{persona.childName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Morning Route:</span>
                <span className="text-slate-200 text-right text-[11px] max-w-[170px] truncate" title={persona.destination}>
                  {persona.destination}
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-400 leading-relaxed italic border-l-2 border-cyan-500/50 pl-3 py-0.5">
              &quot;I need to drop Aarav at school and reach CyberCity on time. During monsoons, if water enters my Activa&apos;s muffler or hides a pothole, my scooter stalls and we get stranded in knee-deep water.&quot;
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 space-y-2">
            <button
              onClick={onOpenRoutePlanner}
              className="hydro-prism-btn w-full py-2 px-3 text-xs font-semibold rounded-xl border border-cyan-500/30 bg-[#080d18] hover:bg-slate-900 text-cyan-300 transition-colors flex items-center justify-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Configure Daily Route ({activeRouteName || '07:40 AM'})</span>
            </button>

            <button
              onClick={handleSendAlert}
              className={`w-full py-2 px-3 text-xs font-semibold rounded-lg border transition-colors flex items-center justify-center gap-1.5 ${
                notificationSent
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              {notificationSent ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>SMS &amp; WhatsApp Alert Sent!</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Notify Family of Safe Route</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Activa Two-Wheeler Vulnerability Assessment (8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
          {/* Risk Level Banner */}
          <div className={`p-4 rounded-xl border ${risk.bg} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold uppercase tracking-wider ${risk.color}`}>
                  {risk.label}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  &middot; Two-Wheeler Safety Metric
                </span>
              </div>
              <h4 className="text-base font-bold text-white mt-0.5">
                {risk.tier === 'HAZARD'
                  ? `High Danger of ${persona.vehicleModel} Engine Hydro-Lock & Skid`
                  : risk.tier === 'CAUTION'
                  ? 'Moderate Splashing Risk & Concealed Road Cracks'
                  : `Safe Driving Conditions for ${persona.vehicleModel}`}
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                {risk.tier === 'HAZARD'
                  ? `Water height (${currentDepthCm.toFixed(1)} cm) exceeds your ${persona.vehicleModel} exhaust limit (${clearanceLimit.toFixed(1)} cm). Sudden deceleration can pull water into the muffler.`
                  : risk.tier === 'CAUTION'
                  ? `Water height (${currentDepthCm.toFixed(1)} cm) is below your ${clearanceLimit.toFixed(1)} cm vehicle limit, but hides surface potholes. Maintain steady throttle.`
                  : `Current water depth (${currentDepthCm.toFixed(1)} cm) is safely below caution thresholds. Normal commute recommended.`}
              </p>
            </div>

            {/* Dotted Radial Risk Gauge (Mobile Montage Style) */}
            <div className="shrink-0 bg-slate-950/70 px-3.5 py-2.5 rounded-2xl border border-slate-800/90 flex items-center gap-3">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                  {Array.from({ length: 24 }).map((_, i) => {
                    const angle = (i / 24) * 2 * Math.PI;
                    const cx = 40 + 30 * Math.cos(angle);
                    const cy = 40 + 30 * Math.sin(angle);
                    const isActive = (i / 24) * 100 < riskScore;
                    const dotColor =
                      risk.tier === 'HAZARD'
                        ? '#fb7185'
                        : risk.tier === 'CAUTION'
                        ? '#fbbf24'
                        : '#34d399';
                    return (
                      <circle
                        key={i}
                        cx={cx}
                        cy={cy}
                        r={isActive ? 2.1 : 1.5}
                        fill={isActive ? dotColor : 'rgba(148, 163, 184, 0.2)'}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className={`text-sm font-bold font-mono tabular-nums ${risk.color}`}>
                    {riskScore}%
                  </span>
                  <span className="text-[9px] text-slate-400 mt-0.5">RISK</span>
                </div>
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-[11px] font-semibold text-white">Hazard Index</div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {currentDepthCm.toFixed(1)} / {clearanceLimit.toFixed(0)}cm
                </div>
              </div>
            </div>
          </div>

          {/* Visual Vehicle Submersion Cross-Section */}
          <VehicleClearanceGraphic
            vehicleCategory={persona.vehicle}
            vehicleModel={persona.vehicleModel}
            currentDepthCm={currentDepthCm}
            clearanceLimitCm={clearanceLimit}
            status={status}
          />

          {/* Vehicle Physical Clearance Specs vs Current Water Depth */}
          <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
            <h5 className="text-xs font-semibold text-slate-300 mb-3 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              {persona.vehicleModel} Thresholds vs Current Water Depth
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Active Vehicle</div>
                <div className="text-sm font-bold text-white truncate" title={persona.vehicleModel}>
                  {persona.vehicleModel}
                </div>
                <div className="text-[10px] text-slate-400">{persona.vehicle}</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Critical Tailpipe Limit</div>
                <div className="text-lg font-bold font-mono text-rose-400 tabular-nums">
                  {clearanceLimit.toFixed(1)} cm
                </div>
                <div className="text-[10px] text-slate-400">Exhaust Backflow Limit</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3">
                <div className="text-[11px] text-slate-400">Current Sensor Depth</div>
                <div className={`text-lg font-bold font-mono tabular-nums ${
                  isVehicleAtRisk ? 'text-rose-400' : currentDepthCm >= cautionThreshold ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {currentDepthCm.toFixed(1)} cm
                </div>
                <div className="text-[10px] text-slate-400">Sector 14 Basin</div>
              </div>
            </div>
          </div>

          {/* Commuter Action Advisory Checklist */}
          <div className="bg-slate-950/60 rounded-xl border border-slate-800 p-4">
            <h5 className="text-xs font-semibold text-slate-300 mb-2">
              Action Plan for {persona.name} ({persona.departureTime}):
            </h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                {isVehicleAtRisk || status === 'HAZARD' ? (
                  <AlertOctagon className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                ) : (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <span>
                  <strong>Primary Route Action:</strong>{' '}
                  {isVehicleAtRisk
                    ? `AVOID Sector 14 Market Road completely for ${persona.vehicleModel}. Proceed via Old Delhi Road Elevated Corridor (+4 mins).`
                    : status === 'HAZARD'
                    ? `Sector 14 Market Dip (${currentDepthCm.toFixed(1)} cm) is passable for ${persona.vehicleModel} (${clearanceLimit.toFixed(1)} cm clearance), but watch for stalled two-wheelers.`
                    : 'Sector 14 Market Road is open and safe to navigate.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Throttle &amp; Braking Protocol:</strong> If crossing standing water, keep steady low-gear momentum so water pressure does not enter the exhaust tailpipe.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Passenger &amp; Pothole Check:</strong> Concealed potholes under murky 5+ cm water cannot be seen; {firstName} should follow center-lane elevated markers.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Keyvo-Inspired 3-Step Safety Workflow Strip */}
      <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="bg-[#080c15] border border-slate-800/90 rounded-xl p-3.5 flex items-start gap-3">
          <span className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono font-bold flex items-center justify-center shrink-0">
            1
          </span>
          <div>
            <div className="font-semibold text-white">Ultrasonic Node Reads Depth</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Roadside ESP8266 + HC-SR04 continuously samples standing water ({currentDepthCm.toFixed(1)} cm).
            </p>
          </div>
        </div>

        <div className="bg-[#080c15] border border-slate-800/90 rounded-xl p-3.5 flex items-start gap-3">
          <span className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold flex items-center justify-center shrink-0">
            2
          </span>
          <div>
            <div className="font-semibold text-white">Matches Vehicle Clearance</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Compares depth against {persona.vehicleModel}&apos;s {clearanceLimit.toFixed(1)} cm tailpipe margin.
            </p>
          </div>
        </div>

        <div className="bg-[#080c15] border border-slate-800/90 rounded-xl p-3.5 flex items-start gap-3">
          <span className="w-6 h-6 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono font-bold flex items-center justify-center shrink-0">
            3
          </span>
          <div>
            <div className="font-semibold text-white">Triggers Detour &amp; Drain Pump</div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isVehicleAtRisk ? 'Old Delhi Road bypass active & MCG pump engaged.' : 'Clear corridor verified for daily departure.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
