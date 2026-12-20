/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { TelemetryData, WaterLevelStatus, HistoricalPoint, HotspotLocation, BlynkConfig, MunicipalLogEntry, CommuterAccount, WeatherSnapshot } from './types';
import { INITIAL_PERSONA, HOTSPOT_LOCATIONS, INITIAL_MUNICIPAL_LOGS, INITIAL_COMMUTER_ACCOUNTS } from './data/mockData';
import { buzzerSound } from './utils/audio';

import { Navbar } from './components/Navbar';
import { StatusHeader } from './components/StatusHeader';
import { TelemetryGauges } from './components/TelemetryGauges';
import { SectorMap } from './components/SectorMap';
import { PersonaSafetyCard } from './components/PersonaSafetyCard';
import { WaterTrendChart } from './components/WaterTrendChart';
import { MunicipalPanel } from './components/MunicipalPanel';
import { MobileSimulatorView } from './components/MobileSimulatorView';
import { BlynkConfigModal } from './components/BlynkConfigModal';
import { CommuterRouteModal } from './components/CommuterRouteModal';
import { SplashIntro } from './components/SplashIntro';

export default function App() {
  // Animated Splash Intro state
  const [showIntro, setShowIntro] = useState<boolean>(true);

  // Automatic responsive viewport detection (< 768px = Mobile App view, >= 768px = Desktop Control Center)
  const [isMobileView, setIsMobileView] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [activeSection, setActiveSection] = useState<string>('overview');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleViewportChange = (e: MediaQueryListEvent) => {
      setIsMobileView(e.matches);
    };
    setIsMobileView(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleViewportChange);
    return () => mediaQuery.removeEventListener('change', handleViewportChange);
  }, []);

  // Commuter Accounts & Daily Route State
  const [accounts, setAccounts] = useState<CommuterAccount[]>(INITIAL_COMMUTER_ACCOUNTS);
  const [activeAccountId, setActiveAccountId] = useState<string>('user-meera');
  const [isCommuterModalOpen, setIsCommuterModalOpen] = useState(false);

  // Modals state
  const [isBlynkModalOpen, setIsBlynkModalOpen] = useState(false);

  // Audio mute state
  const [isMuted, setIsMuted] = useState(true);

  // Realistic sensor noise toggle for evaluation demo
  const [realisticNoise, setRealisticNoise] = useState(true);

  // Selected hotspot for map inspection
  const [selectedHotspotId, setSelectedHotspotId] = useState<string>('sec14-market');

  // Blynk Cloud Configuration (persisted in browser localStorage when user configures it)
  const [blynkConfig, setBlynkConfig] = useState<BlynkConfig>(() => {
    const defaults: BlynkConfig = {
      authToken: '',
      serverHost: 'blynk.cloud',
      pinDepth: 'V0',
      pinAlert: 'V1',
      pinPump: 'V2',
      isLiveConnected: false,
      lastSyncTime: null,
      syncIntervalSec: 2,
      autoPolling: false
    };
    if (typeof window === 'undefined') return defaults;
    try {
      const saved = window.localStorage.getItem('hydroalert_blynk_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        const token = typeof parsed?.authToken === 'string' ? parsed.authToken.trim() : '';
        return {
          ...defaults,
          ...parsed,
          authToken: token,
          autoPolling: Boolean(token) && (parsed?.autoPolling ?? true),
          isLiveConnected: false
        };
      }
    } catch {
      // Ignore storage errors
    }
    return defaults;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem('hydroalert_blynk_config', JSON.stringify(blynkConfig));
    } catch {
      // Ignore storage errors
    }
  }, [blynkConfig]);

  // Core Telemetry State (Starts at 8.4 cm to demonstrate the Sector 14 waterlogging crisis)
  const [currentDepthCm, setCurrentDepthCm] = useState<number>(8.4);
  const [rateOfRise, setRateOfRise] = useState<number>(0.4);
  const [pumpActive, setPumpActive] = useState<boolean>(true);
  const [buzzerActive, setBuzzerActive] = useState<boolean>(true);
  const [barricadeDeployed, setBarricadeDeployed] = useState<boolean>(true);
  const [alertBroadcasted, setAlertBroadcasted] = useState<boolean>(true);

  // Municipal Logs
  const [municipalLogs, setMunicipalLogs] = useState<MunicipalLogEntry[]>(INITIAL_MUNICIPAL_LOGS);

  // Live Sector 14, Gurugram Weather & Rainfall (Open-Meteo keyless API)
  const [weather, setWeather] = useState<WeatherSnapshot>({
    temperatureC: null,
    rainMmHr: null,
    rainProbabilityPct: null,
    conditionLabel: 'Checking...',
    isRaining: false,
    isLive: false,
    updatedAt: null
  });

  useEffect(() => {
    let cancelled = false;

    const describeWmoCode = (code: number, rainVal: number): { label: string; raining: boolean } => {
      if (rainVal > 0.1 || (code >= 51 && code <= 67) || (code >= 80 && code <= 99)) {
        if (code >= 95) return { label: 'Thunderstorm', raining: true };
        if (rainVal >= 4 || code === 65 || code === 82) return { label: 'Heavy Rain', raining: true };
        return { label: 'Light Rain', raining: true };
      }
      if (code === 45 || code === 48) return { label: 'Fog / Mist', raining: false };
      if (code >= 1 && code <= 3) return { label: 'Cloudy', raining: false };
      return { label: 'Clear Sky', raining: false };
    };

    const fetchWeather = async () => {
      try {
        const url =
          'https://api.open-meteo.com/v1/forecast?latitude=28.4744&longitude=77.0405&current=temperature_2m,precipitation,rain,weather_code&hourly=precipitation_probability&forecast_days=1&timezone=Asia%2FKolkata';
        const res = await fetch(url);
        if (!res.ok) throw new Error('Weather request failed');
        const data = await res.json();
        if (cancelled) return;

        const current = data?.current;
        const rainVal = typeof current?.rain === 'number'
          ? current.rain
          : typeof current?.precipitation === 'number'
          ? current.precipitation
          : 0;
        const tempVal = typeof current?.temperature_2m === 'number' ? current.temperature_2m : null;
        const code = typeof current?.weather_code === 'number' ? current.weather_code : 0;

        const nowHour = new Date().getHours();
        const probs: number[] = Array.isArray(data?.hourly?.precipitation_probability)
          ? data.hourly.precipitation_probability
          : [];
        const nextHoursMax = probs.length > 0
          ? Math.max(...probs.slice(nowHour, Math.min(probs.length, nowHour + 3)).map((v) => Number(v) || 0))
          : null;

        const { label, raining } = describeWmoCode(code, rainVal);
        setWeather({
          temperatureC: tempVal,
          rainMmHr: rainVal,
          rainProbabilityPct: nextHoursMax,
          conditionLabel: label,
          isRaining: raining,
          isLive: true,
          updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      } catch {
        if (cancelled) return;
        setWeather((prev) => ({
          ...prev,
          rainMmHr: prev.rainMmHr ?? 0,
          conditionLabel: prev.isLive ? prev.conditionLabel : 'Offline (Local)',
          isLive: false
        }));
      }
    };

    fetchWeather();
    const timer = setInterval(fetchWeather, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  // Historical data points (last 60 minutes)
  const [history, setHistory] = useState<HistoricalPoint[]>(() => {
    const times = ['06:45', '06:55', '07:05', '07:15', '07:25', '07:35', '07:40'];
    const depths = [1.4, 2.1, 3.8, 5.2, 7.1, 8.2, 8.4];
    return times.map((t, idx) => {
      const d = depths[idx];
      return {
        timeStr: t,
        timestamp: Date.now() - (times.length - 1 - idx) * 10 * 60 * 1000,
        depthCm: d,
        status: (d > 7 ? 'HAZARD' : d >= 3 ? 'CAUTION' : 'SAFE') as WaterLevelStatus
      };
    });
  });

  // Compute status from current depth
  const getStatus = useCallback((depth: number): WaterLevelStatus => {
    if (depth < 3.0) return 'SAFE';
    if (depth <= 7.0) return 'CAUTION';
    return 'HAZARD';
  }, []);

  const currentStatus = getStatus(currentDepthCm);

  // Keep buzzer sound synced with buzzerActive & isMuted
  useEffect(() => {
    buzzerSound.setMuted(isMuted);
    if (!isMuted && buzzerActive) {
      buzzerSound.startAlarm();
    } else {
      buzzerSound.stop();
    }
  }, [buzzerActive, isMuted]);

  // Dynamic Hotspot depths updating relative to main sensor node
  const hotspots: HotspotLocation[] = HOTSPOT_LOCATIONS.map((spot) => {
    if (spot.id === 'sec14-market') {
      return {
        ...spot,
        currentDepthCm: currentDepthCm,
        status: currentStatus
      };
    }
    // Proportional depths for surrounding sector terrain
    let factor = 0.55;
    if (spot.id === 'sec14-15-divide') factor = 0.62;
    if (spot.id === 'civil-hosp-road') factor = 0.40;
    if (spot.id === 'old-delhi-bypass') factor = 0.12; // Elevated bypass
    if (spot.id === 'kataria-chowk') factor = 0.28;

    const spotDepth = Math.max(0, currentDepthCm * factor);
    return {
      ...spot,
      currentDepthCm: spotDepth,
      status: getStatus(spotDepth)
    };
  });

  // Telemetry bundle
  const telemetry: TelemetryData = {
    currentDepthCm,
    rateOfRise,
    timestamp: Date.now(),
    batteryLevel: 94,
    wifiRssi: -58,
    tankHeightCm: 20.0,
    pumpActive,
    buzzerActive,
    barricadeDeployed,
    alertBroadcasted
  };

  // Noise simulation effect (automatically paused while live Blynk hardware sync is active)
  useEffect(() => {
    if (!realisticNoise || blynkConfig.isLiveConnected) return;

    const interval = setInterval(() => {
      // Small ripple fluctuation (+/- 0.08 cm) to simulate ultrasonic sound reflection on moving water
      const jitter = (Math.random() - 0.5) * 0.16;
      setCurrentDepthCm((prev) => {
        const next = Math.max(0, Math.min(20, prev + jitter));
        return parseFloat(next.toFixed(2));
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [realisticNoise, blynkConfig.isLiveConnected]);

  // Depth updater
  const handleSetDepth = (newDepth: number) => {
    const clamped = Math.max(0, Math.min(20, newDepth));
    setCurrentDepthCm(clamped);

    const newStatus = getStatus(clamped);
    if (newStatus === 'HAZARD') {
      setBuzzerActive(true);
      setPumpActive(true);
      setBarricadeDeployed(true);
      setRateOfRise(0.5);
    } else if (newStatus === 'CAUTION') {
      setBuzzerActive(false);
      setBarricadeDeployed(false);
      setRateOfRise(0.2);
    } else {
      setBuzzerActive(false);
      setPumpActive(false);
      setBarricadeDeployed(false);
      setRateOfRise(-0.3);
    }

    // Add to history
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setHistory((prev) => [
      ...prev.slice(-10),
      {
        timeStr,
        timestamp: Date.now(),
        depthCm: clamped,
        status: newStatus
      }
    ]);
  };

  // Test buzzer button handler
  const handleTestBuzzer = () => {
    if (isMuted) {
      setIsMuted(false);
      buzzerSound.setMuted(false);
    }
    setBuzzerActive((prev) => !prev);
    buzzerSound.playChirp(2400, 200);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    buzzerSound.setMuted(nextMuted);
    if (!nextMuted) {
      buzzerSound.playChirp(2000, 100);
    }
  };

  // Apply live hardware depth without spamming chart history on identical 2s polls
  const applyLiveDepth = useCallback((newDepth: number) => {
    const clamped = parseFloat(Math.max(0, Math.min(20, newDepth)).toFixed(2));
    setCurrentDepthCm(clamped);

    const newStatus = getStatus(clamped);
    if (newStatus === 'HAZARD') {
      setBuzzerActive(true);
      setPumpActive(true);
      setBarricadeDeployed(true);
      setRateOfRise(0.5);
    } else if (newStatus === 'CAUTION') {
      setBuzzerActive(false);
      setBarricadeDeployed(false);
      setRateOfRise(0.2);
    } else {
      setBuzzerActive(false);
      setPumpActive(false);
      setBarricadeDeployed(false);
      setRateOfRise(-0.3);
    }

    const nowMs = Date.now();
    const now = new Date(nowMs);
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setHistory((prev) => {
      const last = prev[prev.length - 1];
      if (last && nowMs - last.timestamp < 8000 && Math.abs(last.depthCm - clamped) < 0.3) {
        return prev;
      }
      return [
        ...prev.slice(-11),
        {
          timeStr,
          timestamp: nowMs,
          depthCm: clamped,
          status: newStatus
        }
      ];
    });
  }, [getStatus]);

  // Helper to query Blynk Cloud REST API (handles blynk.cloud regional redirects like blr1.blynk.cloud)
  const fetchBlynkValue = useCallback(async (token: string, pin: string, host: string): Promise<{ value: number | null; resolvedHost: string; hardwareOnline: boolean }> => {
    const cleanToken = encodeURIComponent(token.trim());
    const cleanPin = encodeURIComponent(pin.trim() || 'V0');
    const cleanHost = (host || 'blynk.cloud').replace(/^https?:\/\//, '').replace(/\/+$/, '');
    const candidateHosts = cleanHost === 'blynk.cloud'
      ? ['blynk.cloud', 'blr1.blynk.cloud', 'sgp1.blynk.cloud', 'fra1.blynk.cloud', 'ny3.blynk.cloud']
      : [cleanHost];

    for (const h of candidateHosts) {
      try {
        const res = await fetch(`https://${h}/external/api/get?token=${cleanToken}&${cleanPin}`, { cache: 'no-store' });
        if (!res.ok) continue;
        const text = (await res.text()).trim();
        const parsedVal = parseFloat(text);
        if (isNaN(parsedVal)) continue;

        let resolvedHost = h;
        try {
          if (res.url) resolvedHost = new URL(res.url).host || h;
        } catch {
          // Keep h
        }

        let hardwareOnline = true;
        try {
          const hwRes = await fetch(`https://${resolvedHost}/external/api/isHardwareConnected?token=${cleanToken}`, { cache: 'no-store' });
          if (hwRes.ok) {
            const hwText = (await hwRes.text()).trim().toLowerCase();
            hardwareOnline = hwText === 'true';
          }
        } catch {
          // Keep optimistic true if get succeeded
        }

        return { value: parsedVal, resolvedHost, hardwareOnline };
      } catch {
        // Try next candidate host
      }
    }
    return { value: null, resolvedHost: cleanHost, hardwareOnline: false };
  }, []);

  // Test fetch from Blynk REST API
  const handleTestBlynkFetch = useCallback(async (token: string, pin: string, host?: string): Promise<{ ok: boolean; depthCm?: number; hardwareOnline?: boolean; resolvedHost?: string }> => {
    if (!token || token.trim() === '') {
      return { ok: false };
    }
    const result = await fetchBlynkValue(token, pin, host || blynkConfig.serverHost);
    if (result.value !== null) {
      applyLiveDepth(result.value);
      setRealisticNoise(false);
      setBlynkConfig((prev) => ({
        ...prev,
        authToken: token.trim(),
        pinDepth: pin.trim() || 'V0',
        serverHost: result.resolvedHost,
        isLiveConnected: true,
        autoPolling: true,
        lastSyncTime: Date.now()
      }));
      return {
        ok: true,
        depthCm: result.value,
        hardwareOnline: result.hardwareOnline,
        resolvedHost: result.resolvedHost
      };
    }
    return { ok: false };
  }, [applyLiveDepth, blynkConfig.serverHost, fetchBlynkValue]);

  // Continuous live polling loop when Blynk token & autoPolling are active
  useEffect(() => {
    const token = blynkConfig.authToken.trim();
    if (!token || !blynkConfig.autoPolling) return;

    let cancelled = false;

    const pollOnce = async () => {
      const result = await fetchBlynkValue(token, blynkConfig.pinDepth, blynkConfig.serverHost);
      if (cancelled) return;
      if (result.value !== null) {
        applyLiveDepth(result.value);
        setBlynkConfig((prev) => ({
          ...prev,
          serverHost: result.resolvedHost,
          isLiveConnected: true,
          lastSyncTime: Date.now()
        }));
      } else {
        setBlynkConfig((prev) => (prev.isLiveConnected ? { ...prev, isLiveConnected: false } : prev));
      }
    };

    pollOnce();
    const intervalMs = Math.max(1000, (blynkConfig.syncIntervalSec || 2) * 1000);
    const timer = setInterval(pollOnce, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [blynkConfig.authToken, blynkConfig.autoPolling, blynkConfig.pinDepth, blynkConfig.serverHost, blynkConfig.syncIntervalSec, applyLiveDepth, fetchBlynkValue]);

  // Save handler from BlynkConfigModal (auto-starts polling when token is present)
  const handleSaveBlynkConfig = useCallback((newConfig: BlynkConfig) => {
    const cleanToken = newConfig.authToken.trim();
    const shouldPoll = Boolean(cleanToken) && newConfig.autoPolling;
    if (shouldPoll) {
      setRealisticNoise(false);
    }
    setBlynkConfig({
      ...newConfig,
      authToken: cleanToken,
      autoPolling: shouldPoll,
      isLiveConnected: shouldPoll ? newConfig.isLiveConnected : false
    });
  }, []);

  // MCG Action triggers (also syncs Pump V2 back to Blynk Cloud when connected)
  const handleTogglePump = () => {
    const next = !pumpActive;
    setPumpActive(next);
    if (blynkConfig.authToken.trim()) {
      const token = encodeURIComponent(blynkConfig.authToken.trim());
      const pin = encodeURIComponent(blynkConfig.pinPump.trim() || 'V2');
      const host = (blynkConfig.serverHost || 'blynk.cloud').replace(/^https?:\/\//, '').replace(/\/+$/, '');
      fetch(`https://${host}/external/api/update?token=${token}&${pin}=${next ? 1 : 0}`).catch(() => {});
    }
    const newLog: MunicipalLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: next ? 'Submersible Pump #1 Force-Started' : 'Submersible Pump #1 Stopped',
      operator: 'MCG Console Operator',
      type: 'PUMP',
      details: next ? 'Manual override engaged by municipal dispatch. Output: 850 L/min.' : 'Pump deactivated manually.'
    };
    setMunicipalLogs((prev) => [newLog, ...prev]);
  };

  const handleToggleBarricade = () => {
    const next = !barricadeDeployed;
    setBarricadeDeployed(next);
    const newLog: MunicipalLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: next ? 'Automated Barricade Lowered' : 'Automated Barricade Raised',
      operator: 'Traffic Police Station 14',
      type: 'BARRICADE',
      details: next ? 'Entry gate closed to two-wheelers. Flashing LED warning beacons active.' : 'Road reopened to all traffic.'
    };
    setMunicipalLogs((prev) => [newLog, ...prev]);
  };

  const handleBroadcastAlert = () => {
    setAlertBroadcasted(true);
    const newLog: MunicipalLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: 'Emergency Citizen Flash Alert Dispatched',
      operator: 'Gurugram Disaster Management Cell',
      type: 'BROADCAST',
      details: 'SMS sent to 1,420 registered numbers in Sector 14: "Avoid Market Road. Use Old Delhi Road bypass."'
    };
    setMunicipalLogs((prev) => [newLog, ...prev]);
  };

  // Citizen report submission (Mobile -> MCG Audit Trail)
  const handleSubmitCitizenReport = (location: string, depthCategory: string, notes: string) => {
    const newLog: MunicipalLogEntry = {
      id: `citizen-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      action: `Citizen Report: ${location}`,
      operator: `${activeAccount.name} (${activeAccount.vehicleModel})`,
      type: 'CITIZEN_REPORT',
      details: `${depthCategory}${notes ? ` — "${notes}"` : ' — Verified via HydroAlert Mobile.'}`
    };
    setMunicipalLogs((prev) => [newLog, ...prev]);
  };

  // Active Commuter Account & Route
  const activeAccount = accounts.find(a => a.id === activeAccountId) || accounts[0];
  const activeRoute = activeAccount.routes.find(r => r.id === activeAccount.activeRouteId) || activeAccount.routes[0];

  const vehicleCategoryLabel: Record<CommuterAccount['vehicleType'], string> = {
    SCOOTER: 'Two-Wheeler Scooter',
    MOTORCYCLE: 'Two-Wheeler Motorcycle',
    HATCHBACK: 'Hatchback / Sedan',
    SUV: 'Compact / Mid-Size SUV',
    PEDESTRIAN: 'Pedestrian / Cyclist'
  };

  const currentPersona = {
    ...INITIAL_PERSONA,
    name: activeAccount.name,
    role: activeAccount.id === 'user-meera' ? INITIAL_PERSONA.role : 'Sector 14 Daily Commuter',
    vehicle: vehicleCategoryLabel[activeAccount.vehicleType] || INITIAL_PERSONA.vehicle,
    vehicleModel: activeAccount.vehicleModel,
    exhaustClearanceCm: activeAccount.exhaustClearanceCm,
    childName: activeAccount.id === 'user-meera' ? INITIAL_PERSONA.childName : 'Solo Commute',
    destination: activeRoute ? `${activeRoute.origin} ➔ ${activeRoute.waypoint ? activeRoute.waypoint + ' ➔ ' : ''}${activeRoute.destination}` : INITIAL_PERSONA.destination,
    departureTime: activeRoute ? `${activeRoute.departureTime} Daily Commute` : INITIAL_PERSONA.departureTime,
    avatarUrl: activeAccount.avatarUrl || ''
  };

  const recentCitizenReports = municipalLogs.filter((log) => log.type === 'CITIZEN_REPORT');

  const handleUpdateAccount = (updated: CommuterAccount) => {
    setAccounts(prev => prev.map(a => a.id === updated.id ? updated : a));
  };

  // Automatic scroll-spy so the top navbar underline updates smoothly as the user scrolls
  useEffect(() => {
    if (typeof window === 'undefined' || isMobileView) return;

    const sectionIds = ['overview', 'meera', 'map', 'trend', 'mcg'];
    let rafId = 0;

    const updateActiveOnScroll = () => {
      rafId = 0;
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (scrollBottom >= docHeight - 48) {
        setActiveSection('mcg');
        return;
      }

      let current = sectionIds[0];
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveOnScroll);
      }
    };

    updateActiveOnScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isMobileView]);

  // Section smooth scrolling
  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Animated Brand Splash Intro */}
      <SplashIntro isVisible={showIntro} onDismiss={() => setShowIntro(false)} />

      {isMobileView ? (
        /* Native Full-Screen Mobile Commuter View (Auto-activated on < 768px viewports) */
        <MobileSimulatorView
          telemetry={telemetry}
          status={currentStatus}
          persona={currentPersona}
          hotspots={hotspots}
          weather={weather}
          recentCitizenReports={recentCitizenReports}
          onSetDepth={handleSetDepth}
          isBlynkConnected={blynkConfig.isLiveConnected}
          onOpenBlynkConfig={() => setIsBlynkModalOpen(true)}
          onTestBuzzer={handleTestBuzzer}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenRoutePlanner={() => setIsCommuterModalOpen(true)}
          onSubmitCitizenReport={handleSubmitCitizenReport}
          onReplayIntro={() => setShowIntro(true)}
          activeRouteName={activeRoute ? activeRoute.routeName : 'Morning Commute'}
        />
      ) : (
        <>
          {/* Top Bar Navigation */}
          <Navbar
            onOpenBlynkConfig={() => setIsBlynkModalOpen(true)}
            onOpenCommuterModal={() => setIsCommuterModalOpen(true)}
            activeCommuterName={activeAccount.name}
            isBlynkConnected={blynkConfig.isLiveConnected}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            activeSection={activeSection}
            onNavigate={scrollToSection}
          />

          {/* Main Desktop Executive Control Center */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="space-y-6">
              {/* Section 1: Live Road Safety Status Header */}
              <motion.div
                id="overview"
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                <StatusHeader
                  status={currentStatus}
                  currentDepthCm={currentDepthCm}
                  rateOfRise={rateOfRise}
                  buzzerActive={buzzerActive}
                  onTestBuzzer={handleTestBuzzer}
                  isMuted={isMuted}
                  isBlynkConnected={blynkConfig.isLiveConnected}
                  weather={weather}
                  history={history}
                />
              </motion.div>

              {/* Section 2: IoT Sensor Telemetry & Hardware Test Bench */}
              <motion.div
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <TelemetryGauges
                  telemetry={telemetry}
                  status={currentStatus}
                  onSetDepth={handleSetDepth}
                  realisticNoise={realisticNoise}
                  onToggleNoise={() => setRealisticNoise(!realisticNoise)}
                  onSelectPreset={handleSetDepth}
                  tankHeight={20.0}
                />
              </motion.div>

              {/* Section 3: Persona Safety Card (Empathy Connection for Active Commuter) */}
              <motion.div
                id="meera"
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <PersonaSafetyCard
                  persona={currentPersona}
                  currentDepthCm={currentDepthCm}
                  status={currentStatus}
                  onOpenRoutePlanner={() => setIsCommuterModalOpen(true)}
                  activeRouteName={activeRoute ? activeRoute.routeName : 'Daily Commute'}
                />
              </motion.div>

              {/* Section 4: Sector 14 Interactive Hotspot Map */}
              <motion.div
                id="map"
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <SectorMap
                  hotspots={hotspots}
                  currentSensorDepth={currentDepthCm}
                  currentStatus={currentStatus}
                  selectedHotspotId={selectedHotspotId}
                  onSelectHotspot={setSelectedHotspotId}
                />
              </motion.div>

              {/* Section 5: Historical Water Trend Chart */}
              <motion.div
                id="trend"
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <WaterTrendChart
                  history={history}
                  currentDepthCm={currentDepthCm}
                  currentStatus={currentStatus}
                />
              </motion.div>

              {/* Section 6: Municipal Emergency Action Panel (MCG) */}
              <motion.div
                id="mcg"
                className="scroll-mt-20"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <MunicipalPanel
                  pumpActive={pumpActive}
                  onTogglePump={handleTogglePump}
                  barricadeDeployed={barricadeDeployed}
                  onToggleBarricade={handleToggleBarricade}
                  alertBroadcasted={alertBroadcasted}
                  onBroadcastAlert={handleBroadcastAlert}
                  logs={municipalLogs}
                  currentStatus={currentStatus}
                  currentDepthCm={currentDepthCm}
                  activeCommuterName={activeAccount.name}
                />
              </motion.div>
            </div>
          </main>

          {/* Clean Footer (Compliant with Anti-Slop Discipline) */}
          <footer className="border-t border-slate-900 bg-slate-950/80 py-6 mt-12 text-slate-400 text-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white">HydroAlert</span>
                <span aria-hidden="true">&middot;</span>
                <span>Sector 14 Gurugram IoT Waterlogging &amp; Commuter Safety</span>
              </div>

              <div className="flex items-center gap-4 text-slate-400">
                <span>By Harshita, Karnika, Riya, Komal, Amrit</span>
                <span aria-hidden="true">&middot;</span>
                <button
                  onClick={() => setShowIntro(true)}
                  className="text-slate-300 hover:text-cyan-300 underline font-medium"
                >
                  Replay Intro
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Commuter Route Intelligence & Login Modal */}
      <CommuterRouteModal
        isOpen={isCommuterModalOpen}
        onClose={() => setIsCommuterModalOpen(false)}
        accounts={accounts}
        activeAccount={activeAccount}
        onSelectAccount={(accId) => setActiveAccountId(accId)}
        onUpdateAccount={handleUpdateAccount}
        currentDepthCm={currentDepthCm}
        currentStatus={currentStatus}
      />

      {/* Blynk Cloud Configuration Modal */}
      <BlynkConfigModal
        isOpen={isBlynkModalOpen}
        onClose={() => setIsBlynkModalOpen(false)}
        config={blynkConfig}
        onSaveConfig={handleSaveBlynkConfig}
        onTestFetch={handleTestBlynkFetch}
      />
    </div>
  );
}
