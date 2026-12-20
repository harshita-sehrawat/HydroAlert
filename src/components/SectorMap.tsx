import React, { useState } from 'react';
import { HotspotLocation, WaterLevelStatus } from '../types';
import { MapPin, Navigation, Compass, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SectorMapProps {
  hotspots: HotspotLocation[];
  currentSensorDepth: number;
  currentStatus: WaterLevelStatus;
  selectedHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const SectorMap: React.FC<SectorMapProps> = ({
  hotspots,
  currentStatus,
  selectedHotspotId,
  onSelectHotspot
}) => {
  const [activeTab, setActiveTab] = useState<'map' | 'elevation'>('map');

  const selectedHotspot = hotspots.find(h => h.id === selectedHotspotId) || hotspots[0];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              Sector 14 Hotspot Map &amp; Commuter Bypass
            </h3>
            <span className="text-xs bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded">
              Gurugram Drainage Grid
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time elevation baselines &middot; Two-wheeler bypass navigation around flooded depressions
          </p>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
          <button
            onClick={() => setActiveTab('map')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'map'
                ? 'bg-slate-800 text-cyan-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Interactive Map
          </button>
          <button
            onClick={() => setActiveTab('elevation')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'elevation'
                ? 'bg-slate-800 text-cyan-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Elevation Profile
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Map Canvas (8 cols) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800/80 p-4 relative overflow-hidden min-h-[380px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {activeTab === 'map' ? (
              <motion.div
                key="map-tab"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
              {/* Map SVG Canvas */}
              <div className="relative w-full h-[320px] rounded-lg overflow-hidden bg-slate-950">
                <svg
                  viewBox="0 0 800 450"
                  className="w-full h-full select-none"
                  style={{ filter: 'drop-shadow(0 0 10px rgba(0,0,0,0.5))' }}
                >
                  <defs>
                    {/* Water flow pattern */}
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(51, 65, 85, 0.25)" strokeWidth="1" />
                    </pattern>
                    {/* Hazard glow filter */}
                    <filter id="hazardGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="6" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Sector Grid Texture */}
                  <rect width="800" height="450" fill="url(#grid)" />

                  {/* Gurugram Sector 14 Land Boundaries */}
                  <path
                    d="M 60,30 L 740,30 L 750,420 L 50,410 Z"
                    fill="rgba(15, 23, 42, 0.7)"
                    stroke="rgba(71, 85, 105, 0.4)"
                    strokeWidth="2"
                  />

                  {/* Sector 14 Residential Blocks */}
                  <rect x="90" y="60" width="160" height="110" rx="6" fill="rgba(30, 41, 59, 0.5)" stroke="rgba(51, 65, 85, 0.6)" />
                  <text x="170" y="120" fill="rgba(148, 163, 184, 0.6)" fontSize="11" textAnchor="middle" fontWeight="500">Block A (Housing)</text>

                  <rect x="280" y="60" width="180" height="110" rx="6" fill="rgba(30, 41, 59, 0.5)" stroke="rgba(51, 65, 85, 0.6)" />
                  <text x="370" y="120" fill="rgba(148, 163, 184, 0.6)" fontSize="11" textAnchor="middle" fontWeight="500">Block B (EuroKids School)</text>

                  <rect x="520" y="60" width="190" height="110" rx="6" fill="rgba(30, 41, 59, 0.5)" stroke="rgba(51, 65, 85, 0.6)" />
                  <text x="615" y="120" fill="rgba(148, 163, 184, 0.6)" fontSize="11" textAnchor="middle" fontWeight="500">Sector 14 HUDA Market</text>

                  <rect x="90" y="270" width="220" height="110" rx="6" fill="rgba(30, 41, 59, 0.5)" stroke="rgba(51, 65, 85, 0.6)" />
                  <text x="200" y="330" fill="rgba(148, 163, 184, 0.6)" fontSize="11" textAnchor="middle" fontWeight="500">Civil Hospital Complex</text>

                  {/* Primary Road: Sector 14 Main Market Road (Flooding hotspot underpass) */}
                  <path
                    d="M 70,220 L 730,220"
                    fill="none"
                    stroke={currentStatus === 'HAZARD' ? '#e11d48' : currentStatus === 'CAUTION' ? '#d97706' : '#334155'}
                    strokeWidth="18"
                    strokeLinecap="round"
                    className="transition-colors duration-500"
                  />
                  <text x="220" y="212" fill="#cbd5e1" fontSize="10" fontWeight="600" letterSpacing="1">
                    SECTOR 14 MAIN MARKET ROAD (PRIMARY)
                  </text>

                  {/* Dividing Road to Sector 15 */}
                  <path
                    d="M 480,40 L 480,410"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <text x="495" y="380" fill="#94a3b8" fontSize="9" fontWeight="500" transform="rotate(90, 495, 380)">
                    SEC 14/15 DIVIDING ROAD
                  </text>

                  {/* Civil Hospital Access Lane */}
                  <path
                    d="M 230,40 L 230,410"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />

                  {/* Recommended Safe Bypass: Old Delhi Road Elevated Corridor */}
                  <path
                    d="M 70,390 L 740,390"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <text x="180" y="405" fill="#38bdf8" fontSize="10" fontWeight="700" letterSpacing="1">
                    ★ OLD DELHI ROAD ELEVATED BYPASS (SAFE ROUTE)
                  </text>

                  {/* Detour Directional Arrows & Path for Meera Sharma */}
                  {currentStatus === 'HAZARD' && (
                    <g className="animate-pulse">
                      {/* Red cross on flooded depression */}
                      <circle cx="340" cy="220" r="32" fill="rgba(225, 29, 72, 0.25)" filter="url(#hazardGlow)" />
                      <line x1="324" y1="204" x2="356" y2="236" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
                      <line x1="356" y1="204" x2="324" y2="236" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
                      <text x="340" y="268" fill="#fda4af" fontSize="11" fontWeight="bold" textAnchor="middle">
                        ROAD SUBMERGED (HYDRO-LOCK HAZARD)
                      </text>

                      {/* Animated green detour bypass path */}
                      <path
                        d="M 140,220 L 140,390 L 680,390 L 680,220"
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="5"
                        strokeDasharray="8 6"
                        strokeLinecap="round"
                        className="animate-hydro-dash"
                      />
                      <text x="410" y="380" fill="#34d399" fontSize="11" fontWeight="bold" textAnchor="middle">
                        SAFE TWO-WHEELER BYPASS (+4 MINS)
                      </text>
                    </g>
                  )}

                  {/* Hotspot Map Pins */}
                  {hotspots.map((spot) => {
                    // Map coordinate percentages to 800x450
                    const cx = (spot.coordinates.x / 100) * 700 + 50;
                    const cy = (spot.coordinates.y / 100) * 350 + 50;
                    const isSelected = spot.id === selectedHotspotId;

                    return (
                      <g
                        key={spot.id}
                        onClick={() => onSelectHotspot(spot.id)}
                        className="cursor-pointer group"
                      >
                        {/* Outer pulse circle */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 18 : 12}
                          fill={
                            spot.status === 'HAZARD'
                              ? 'rgba(239, 68, 68, 0.3)'
                              : spot.status === 'CAUTION'
                              ? 'rgba(245, 158, 11, 0.3)'
                              : 'rgba(16, 185, 129, 0.3)'
                          }
                          className={spot.status === 'HAZARD' ? 'animate-ping' : ''}
                        />
                        {/* Pin core circle */}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 10 : 7}
                          fill={
                            spot.status === 'HAZARD'
                              ? '#ef4444'
                              : spot.status === 'CAUTION'
                              ? '#f59e0b'
                              : '#10b981'
                          }
                          stroke="#ffffff"
                          strokeWidth={isSelected ? 3 : 1.5}
                        />
                        {/* Node Name Tag */}
                        <text
                          x={cx}
                          y={cy - 16}
                          fill="#ffffff"
                          fontSize="10"
                          fontWeight="600"
                          textAnchor="middle"
                          className="drop-shadow"
                        >
                          {spot.isSensorNode ? '📡 Node 1 (ESP8266)' : spot.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Compass Marker */}
                <div className="absolute top-3 right-3 bg-slate-900/80 border border-slate-700/60 rounded-lg p-1.5 flex items-center gap-1 text-[10px] text-slate-300 font-mono">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>NORTH</span>
                </div>

                {/* Map Legend */}
                <div className="absolute bottom-3 left-3 bg-slate-900/90 border border-slate-700/60 rounded-lg px-2.5 py-1.5 flex items-center gap-4 text-[10px] text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                    Safe (&lt;3cm)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                    Caution (3-7cm)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                    Hazard (&gt;7cm)
                  </span>
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-400">
                    <Navigation className="w-3 h-3 text-emerald-400 inline" /> Safe Detour
                  </span>
                </div>
              </div>

              {/* Dynamic Route Guidance Strip */}
              <div className="mt-3 p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-slate-300">
                    <strong className="text-white">Active Commute Advisory:</strong>{' '}
                    {currentStatus === 'HAZARD'
                      ? 'Market Dip submerged! Take Old Delhi Road bypass to avoid scooter hydro-lock.'
                      : currentStatus === 'CAUTION'
                      ? 'Sector 14 underpass has moderate puddles. Ride with steady throttle.'
                      : 'All arterial roads in Sector 14 are clear for normal commuting.'}
                  </span>
                </div>
                <span className="text-emerald-400 font-mono font-semibold shrink-0">
                  {currentStatus === 'HAZARD' ? '+4 min detour' : '0 min delay'}
                </span>
              </div>
              </motion.div>
            ) : (
              /* Elevation & Topographical Cross-Section View */
              <motion.div
                key="elevation-tab"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="p-4 space-y-4"
              >
              <div className="text-xs text-slate-300">
                <h4 className="font-semibold text-white mb-1">Sector 14 Topographical Depression Analysis</h4>
                <p className="text-slate-400 text-xs">
                  Sector 14 Market Dip sits at 219.2 meters above sea level, creating a natural bowl that fills rapidly before municipal gravity drains can discharge runoff into the Najafgarh drain basin.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {hotspots.map((spot) => {
                  const elevationDelta = (spot.elevationMeters - 219.0) * 15; // visual bar
                  return (
                    <div key={spot.id} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-white flex items-center gap-1.5">
                          {spot.name}
                          {spot.isSensorNode && (
                            <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-1.5 rounded">
                              HC-SR04 Node
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-slate-300 tabular-nums">
                          Elev: {spot.elevationMeters.toFixed(1)}m ASL
                        </span>
                      </div>

                      <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden flex">
                        <div
                          className={`h-full transition-all duration-300 ${
                            spot.status === 'HAZARD'
                              ? 'bg-rose-500'
                              : spot.status === 'CAUTION'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, Math.max(15, elevationDelta))}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1.5 font-mono">
                        <span>Water Depth: <strong className="text-white">{spot.currentDepthCm.toFixed(1)} cm</strong></span>
                        <span>Pothole Vulnerability: <strong className={spot.potholeRisk === 'HIGH' ? 'text-rose-400' : 'text-slate-300'}>{spot.potholeRisk}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Right Details Panel for Selected Hotspot (4 cols) */}
        <motion.div
          key={selectedHotspot.id}
          initial={{ opacity: 0.65, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="lg:col-span-4 bg-slate-950/60 rounded-xl border border-slate-800 p-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Selected Hotspot Details
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                selectedHotspot.status === 'HAZARD'
                  ? 'bg-rose-950 text-rose-300 border-rose-800'
                  : selectedHotspot.status === 'CAUTION'
                  ? 'bg-amber-950 text-amber-300 border-amber-800'
                  : 'bg-emerald-950 text-emerald-300 border-emerald-800'
              }`}>
                {selectedHotspot.status}
              </span>
            </div>

            <h4 className="text-base font-bold text-white mb-1">
              {selectedHotspot.name}
            </h4>
            <div className="text-xs text-slate-400 mb-3 font-mono">
              {selectedHotspot.subZone}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              {selectedHotspot.description}
            </p>

            <div className="space-y-2.5 text-xs border-t border-slate-800/80 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Current Depth:</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {selectedHotspot.currentDepthCm.toFixed(1)} cm
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Road Elevation:</span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {selectedHotspot.elevationMeters} m (ASL)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pothole Concealment:</span>
                <span className={`font-semibold ${
                  selectedHotspot.potholeRisk === 'HIGH' ? 'text-rose-400' : 'text-slate-300'
                }`}>
                  {selectedHotspot.potholeRisk}
                </span>
              </div>
            </div>

            <div className="mt-4 p-3 rounded-lg bg-slate-900 border border-slate-800">
              <div className="text-[11px] font-semibold text-cyan-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Navigation Directive
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedHotspot.bypassRecommendation}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4">
            <button
              onClick={() => {
                // Quick switch to safe bypass node
                onSelectHotspot('old-delhi-bypass');
              }}
              className="w-full py-2 px-3 text-xs font-semibold text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800 rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Select Old Delhi Road Bypass</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
