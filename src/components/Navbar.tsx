import React from 'react';
import { Radio, Volume2, VolumeX, Navigation } from 'lucide-react';
import { motion } from 'motion/react';
import { HydroAlertLogo } from './HydroAlertLogo';

interface NavbarProps {
  onOpenBlynkConfig: () => void;
  onOpenCommuterModal: () => void;
  activeCommuterName: string;
  isBlynkConnected: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenBlynkConfig,
  onOpenCommuterModal,
  activeCommuterName,
  isBlynkConnected,
  isMuted,
  onToggleMute,
  activeSection,
  onNavigate
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Zone 1: Single text element wordmark displaying HydroAlert */}
          <div className="flex items-center gap-3 shrink-0">
            <HydroAlertLogo size={36} className="shrink-0" />
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); onNavigate('overview'); }}
              className="text-lg font-bold tracking-tight text-white hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0"
              title="HydroAlert - Urban Waterlogging Navigation & Commuter Safety System"
            >
              HydroAlert
            </a>
            <span className="hidden sm:inline-block text-xs text-slate-400 border-l border-slate-700 pl-3 py-0.5">
              Sector 14 Gurugram
            </span>
          </div>

          {/* Zone 2: Clean navigation links with smooth sliding scroll-spy underline */}
          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-slate-300">
            {[
              { id: 'overview', label: 'Live Telemetry' },
              { id: 'meera', label: "Meera's Route" },
              { id: 'map', label: 'Hotspot Map' },
              { id: 'trend', label: 'Water Trend' },
              { id: 'mcg', label: 'MCG Controls' }
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`relative hover:text-cyan-400 transition-colors whitespace-nowrap shrink-0 py-1.5 ${
                    isActive ? 'text-cyan-400 font-semibold' : 'text-slate-300'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbarActiveUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-cyan-400 to-sky-300 rounded-full shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary action controls */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Commuter Login & Route Planner Trigger */}
            <button
              onClick={onOpenCommuterModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-cyan-500/40 bg-cyan-950/60 text-cyan-300 hover:bg-cyan-900/60 transition-colors whitespace-nowrap shrink-0"
              title="Log in and customize your daily commute route in Sector 14"
            >
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">My Route ({activeCommuterName.split(' ')[0]})</span>
              <span className="sm:hidden">Route</span>
            </button>

            {/* Buzzer Sound Toggle */}
            <button
              onClick={onToggleMute}
              title={isMuted ? "Hardware Buzzer Muted" : "Hardware Buzzer Sound Active"}
              className={`p-2 rounded-lg border transition-colors ${
                isMuted
                  ? 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Blynk Config Trigger */}
            <button
              onClick={onOpenBlynkConfig}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                isBlynkConnected
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isBlynkConnected ? 'Blynk Live' : 'Blynk Sync'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
