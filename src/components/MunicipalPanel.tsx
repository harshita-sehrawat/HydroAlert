import React, { useState } from 'react';
import { MunicipalLogEntry, WaterLevelStatus } from '../types';
import { Power, ShieldAlert, Radio, Send, CheckCircle2, History, AlertCircle } from 'lucide-react';

interface MunicipalPanelProps {
  pumpActive: boolean;
  onTogglePump: () => void;
  barricadeDeployed: boolean;
  onToggleBarricade: () => void;
  alertBroadcasted: boolean;
  onBroadcastAlert: () => void;
  logs: MunicipalLogEntry[];
  currentStatus: WaterLevelStatus;
  currentDepthCm: number;
  activeCommuterName: string;
}

export const MunicipalPanel: React.FC<MunicipalPanelProps> = ({
  pumpActive,
  onTogglePump,
  barricadeDeployed,
  onToggleBarricade,
  alertBroadcasted,
  onBroadcastAlert,
  logs,
  currentStatus,
  currentDepthCm,
  activeCommuterName
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filteredLogs = logs.filter(log => {
    if (filterType === 'ALL') return true;
    return log.type === filterType;
  });

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 lg:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-white tracking-tight">
              Municipal Emergency Action Panel (MCG Gurugram)
            </h3>
            <span className="text-xs bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded">
              Sector 14 Zone Control
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Municipal Corporation of Gurugram &middot; Automated drainage pumps &amp; commuter safety barricades
          </p>
        </div>

        {/* MCG Control Station Badge */}
        <div className="flex items-center gap-2 px-3 py-1 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          <span>MCG Gateway: Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Emergency Triggers & Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Card 1: Submersible Storm Drain Pump Control */}
          <div className={`p-4 rounded-xl border transition-all ${
            pumpActive
              ? 'bg-emerald-950/40 border-emerald-500/40'
              : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg ${pumpActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                  <Power className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Submersible Drain Pump #1</h4>
                  <div className="text-[11px] text-slate-400">Sector 14 Basin Culvert (850 L/min)</div>
                </div>
              </div>
              <button
                onClick={onTogglePump}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  pumpActive
                    ? 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {pumpActive ? 'ENGAGED (Auto)' : 'START PUMP'}
              </button>
            </div>
            <p className="text-xs text-slate-300">
              {currentDepthCm > 7.0
                ? 'Automated trigger is active: pump runs continuously when water depth exceeds 7.0 cm threshold.'
                : 'Pumps are currently in standby mode; auto-starts when flood hazard threshold is crossed.'}
            </p>
          </div>

          {/* Card 2: Automated Physical Boom Barricade */}
          <div className={`p-4 rounded-xl border transition-all ${
            barricadeDeployed
              ? 'bg-rose-950/40 border-rose-500/40'
              : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg ${barricadeDeployed ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Automated Road Barricade</h4>
                  <div className="text-[11px] text-slate-400">Market Dip Two-Wheeler Entry Gate</div>
                </div>
              </div>
              <button
                onClick={onToggleBarricade}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  barricadeDeployed
                    ? 'bg-rose-600 text-white border-rose-500 hover:bg-rose-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {barricadeDeployed ? 'DEPLOYED (Closed)' : 'DEPLOY BARRIER'}
              </button>
            </div>
            <p className="text-xs text-slate-300">
              {barricadeDeployed
                ? 'Barrier down with flashing LED strobes to prevent low-clearance scooters from entering the flooded depression.'
                : 'Road barrier is open. Manual or automated deployment prevents two-wheeler engine submergence.'}
            </p>
          </div>

          {/* Card 3: Emergency SMS / Citizen Broadcast Alert */}
          <div className={`p-4 rounded-xl border transition-all ${
            alertBroadcasted
              ? 'bg-cyan-950/40 border-cyan-500/40'
              : 'bg-slate-950/60 border-slate-800'
          }`}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg ${alertBroadcasted ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-800 text-slate-400'}`}>
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Emergency Citizen Alert</h4>
                  <div className="text-[11px] text-slate-400">Sector 14 Commuter WhatsApp &amp; SMS Broadcast</div>
                </div>
              </div>
              <button
                onClick={onBroadcastAlert}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  alertBroadcasted
                    ? 'bg-cyan-600 text-white border-cyan-500 hover:bg-cyan-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {alertBroadcasted ? 'DISPATCHED' : 'BROADCAST ALERT'}
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Sends automated geofenced warning notifications to registered commuters (including {activeCommuterName}) before their morning departure.
            </p>
          </div>
        </div>

        {/* Right Column: Municipal Operational Audit Log (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950/60 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-cyan-400" />
                MCG Municipal Action Audit Trail
              </span>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800 text-xs flex-wrap">
                {(['ALL', 'PUMP', 'BARRICADE', 'BROADCAST', 'CITIZEN_REPORT'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setFilterType(filter)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      filterType === filter
                        ? 'bg-slate-800 text-cyan-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {filter === 'CITIZEN_REPORT' ? 'CITIZEN' : filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Log Entries List */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        log.type === 'PUMP'
                          ? 'bg-emerald-400'
                          : log.type === 'BARRICADE'
                          ? 'bg-rose-400'
                          : log.type === 'CITIZEN_REPORT'
                          ? 'bg-amber-400'
                          : 'bg-cyan-400'
                      }`} />
                      {log.action}
                    </span>
                    <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                      {log.timestamp}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mb-1">
                    Dispatched by: {log.operator} &middot; Type: {log.type}
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">
                    {log.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>MCG Central Monitoring: Station 14-A</span>
            <span className="font-mono text-slate-300">Verified System Audit</span>
          </div>
        </div>
      </div>
    </div>
  );
};
