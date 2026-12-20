import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HydroAlertLogo } from './HydroAlertLogo';

interface SplashIntroProps {
  isVisible: boolean;
  onDismiss: () => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = ({ isVisible, onDismiss }) => {
  useEffect(() => {
    if (!isVisible) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, 2300);
    return () => clearTimeout(timer);
  }, [isVisible, onDismiss]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } }}
          onClick={onDismiss}
          className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center px-6 cursor-pointer select-none overflow-hidden"
          role="dialog"
          aria-label="HydroAlert Intro Animation"
        >
          {/* Animated Sonar / Ultrasonic Water Ripples */}
          <div className="relative flex items-center justify-center mb-6">
            <motion.div
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: [0.8, 1.9], opacity: [0.55, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-28 h-28 rounded-full border-2 border-cyan-400/50"
            />
            <motion.div
              initial={{ scale: 0.6, opacity: 0.5 }}
              animate={{ scale: [0.8, 2.3], opacity: [0.4, 0] }}
              transition={{ duration: 1.8, delay: 0.45, repeat: Infinity, ease: 'easeOut' }}
              className="absolute w-28 h-28 rounded-full border border-cyan-500/40"
            />

            {/* Main Brand Emblem */}
            <motion.div
              initial={{ scale: 0.45, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 p-3 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl shadow-cyan-500/20"
            >
              <HydroAlertLogo size={76} animated />
            </motion.div>
          </div>

          {/* Animated Brand Name */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-2"
          >
            Hydro<span className="text-cyan-400">Alert</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-sm sm:text-base text-slate-300 font-medium text-center max-w-md"
          >
            Smart Flood Tracking &middot; Safe Daily Commutes
          </motion.p>

          {/* Location & Team Attribution */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-5 text-xs text-slate-400 text-center space-y-1"
          >
            <div>Sector 14, Gurugram &middot; Urban Waterlogging Early Warning</div>
            <div className="text-cyan-400/90 font-medium">
              By Harshita, Karnika, Riya, Komal &amp; Amrit
            </div>
          </motion.div>

          {/* Loading / Progress Line */}
          <div className="w-48 h-1 bg-slate-800 rounded-full overflow-hidden mt-8">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 2.1, ease: 'easeInOut' }}
              style={{ transformOrigin: 'left' }}
              className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
            />
          </div>

          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            onClick={(e) => { e.stopPropagation(); onDismiss(); }}
            className="mt-4 text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            Click anywhere to skip
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
