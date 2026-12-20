import React, { useState, useEffect } from 'react';
import { CommuterAccount, CustomRoute, VehicleType, WaterLevelStatus } from '../types';
import { 
  User, 
  MapPin, 
  Navigation, 
  Clock, 
  Bike, 
  Car, 
  ShieldAlert, 
  ShieldCheck, 
  Plus, 
  Check, 
  X, 
  Send,
  AlertTriangle
} from 'lucide-react';
import { motion } from 'motion/react';

interface CommuterRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: CommuterAccount[];
  activeAccount: CommuterAccount;
  onSelectAccount: (accountId: string) => void;
  onUpdateAccount: (updatedAccount: CommuterAccount) => void;
  currentDepthCm: number;
  currentStatus: WaterLevelStatus;
}

export const CommuterRouteModal: React.FC<CommuterRouteModalProps> = ({
  isOpen,
  onClose,
  accounts,
  activeAccount,
  onSelectAccount,
  onUpdateAccount,
  currentDepthCm,
  currentStatus
}) => {
  const [activeTab, setActiveTab] = useState<'routes' | 'add_route' | 'profile'>('routes');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(activeAccount.activeRouteId);

  // New Route form state
  const [newRoute, setNewRoute] = useState<Partial<CustomRoute>>({
    routeName: '',
    origin: '',
    waypoint: '',
    destination: '',
    departureTime: '07:45 AM',
    returnTime: '06:00 PM',
    passesMarketDip: true,
    passesDividingRoad: false,
    passesCivilHospital: false
  });

  // Profile edit state
  const [editProfile, setEditProfile] = useState<CommuterAccount>({ ...activeAccount });
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    setSelectedRouteId(activeAccount.activeRouteId);
    setEditProfile({ ...activeAccount });
  }, [activeAccount]);

  if (!isOpen) return null;

  const currentRoute = activeAccount.routes.find(r => r.id === selectedRouteId) || activeAccount.routes[0];

  // Calculate tailored safety risk for current vehicle and route
  const getRouteRisk = (route: CustomRoute) => {
    let intersectsHazard = false;
    let maxDepthAlongRoute = 0;

    if (route.passesMarketDip) {
      intersectsHazard = true;
      maxDepthAlongRoute = Math.max(maxDepthAlongRoute, currentDepthCm);
    }
    if (route.passesDividingRoad) {
      intersectsHazard = true;
      maxDepthAlongRoute = Math.max(maxDepthAlongRoute, currentDepthCm * 0.62);
    }
    if (route.passesCivilHospital) {
      maxDepthAlongRoute = Math.max(maxDepthAlongRoute, currentDepthCm * 0.40);
    }

    const isExhaustVulnerable = maxDepthAlongRoute >= activeAccount.exhaustClearanceCm;

    if (isExhaustVulnerable && maxDepthAlongRoute > 3.0) {
      return {
        verdict: 'CRITICAL HAZARD · REROUTE REQUIRED',
        color: 'text-rose-400',
        bg: 'bg-rose-950/60 border-rose-500/50',
        icon: ShieldAlert,
        advice: `Water level (${maxDepthAlongRoute.toFixed(1)}cm) along your route exceeds your ${activeAccount.vehicleModel} clearance threshold (${activeAccount.exhaustClearanceCm}cm). Engine stall and hydro-lock danger!`,
        recommendedDetour: 'Take Old Delhi Road Elevated Corridor (224.8m ASL) to avoid the Sector 14 Market depression entirely.'
      };
    } else if (maxDepthAlongRoute > 3.0) {
      return {
        verdict: 'CAUTION · PASSABLE WITH STEADY THROTTLE',
        color: 'text-amber-400',
        bg: 'bg-amber-950/60 border-amber-500/50',
        icon: AlertTriangle,
        advice: `Puddles up to ${maxDepthAlongRoute.toFixed(1)}cm detected on your path. Road surface potholes may be concealed. Ride in center lane.`,
        recommendedDetour: 'Proceed with low speed (<20 km/h); maintain steady engine throttle.'
      };
    } else {
      return {
        verdict: 'ROUTE 100% CLEAR · SAFE TO COMMUTE',
        color: 'text-emerald-400',
        bg: 'bg-emerald-950/60 border-emerald-500/50',
        icon: ShieldCheck,
        advice: `All corridors along ${route.routeName} have water levels below 3.0cm. Zero hydro-lock risk.`,
        recommendedDetour: 'Direct route is optimal. Estimated commute time: 18 mins.'
      };
    }
  };

  const routeRisk = currentRoute ? getRouteRisk(currentRoute) : null;
  const RiskIcon = routeRisk ? routeRisk.icon : ShieldCheck;

  const handleSaveNewRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoute.routeName || !newRoute.origin || !newRoute.destination) return;

    const createdRoute: CustomRoute = {
      id: `route-${Date.now()}`,
      routeName: newRoute.routeName || 'My Daily Commute',
      origin: newRoute.origin || 'Sector 14',
      waypoint: newRoute.waypoint || '',
      destination: newRoute.destination || 'CyberCity',
      departureTime: newRoute.departureTime || '07:45 AM',
      returnTime: newRoute.returnTime || '06:00 PM',
      passesMarketDip: !!newRoute.passesMarketDip,
      passesDividingRoad: !!newRoute.passesDividingRoad,
      passesCivilHospital: !!newRoute.passesCivilHospital
    };

    const updatedAccount: CommuterAccount = {
      ...activeAccount,
      routes: [...activeAccount.routes, createdRoute],
      activeRouteId: createdRoute.id
    };

    onUpdateAccount(updatedAccount);
    setSelectedRouteId(createdRoute.id);
    setActiveTab('routes');
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateAccount(editProfile);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  const getVehicleThreshold = (type: VehicleType) => {
    switch (type) {
      case 'SCOOTER': return 7.0;
      case 'MOTORCYCLE': return 12.0;
      case 'HATCHBACK': return 14.0;
      case 'SUV': return 20.0;
      case 'PEDESTRIAN': return 5.0;
      default: return 7.0;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-600 text-white flex items-center justify-center shadow-sm">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Commuter Route Intelligence &amp; Login
              </h3>
              <p className="text-xs text-slate-400">
                Personalized waterlogging checks tailored to your vehicle &amp; daily commute times
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Account Bar & Quick Account Switcher */}
        <div className="px-5 py-3 bg-slate-950/70 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800 flex items-center justify-center font-bold">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-slate-400">Active Commuter: </span>
              <strong className="text-white">{activeAccount.name}</strong>
              <span className="text-slate-500 mx-1.5">&middot;</span>
              <span className="text-cyan-400 font-mono font-medium">{activeAccount.vehicleModel}</span>
              <span className="text-slate-500 mx-1.5">&middot;</span>
              <span className="text-slate-400 font-mono">Tailpipe Limit: {activeAccount.exhaustClearanceCm}cm</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Switch Account:</span>
            <select
              value={activeAccount.id}
              onChange={(e) => onSelectAccount(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-white text-xs rounded px-2 py-1 focus:outline-none focus:border-cyan-500"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} ({acc.vehicleModel})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center px-5 pt-3 border-b border-slate-800 bg-slate-950/30 gap-4 text-xs">
          <button
            onClick={() => setActiveTab('routes')}
            className={`pb-2.5 font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'routes'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>My Daily Routes ({activeAccount.routes.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('add_route')}
            className={`pb-2.5 font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'add_route'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Custom Daily Route</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Commuter Vehicle &amp; Phone Profile</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
          {savedFeedback && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 rounded-lg flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Route and commuter preferences successfully saved!</span>
            </div>
          )}

          {activeTab === 'routes' && (
            <>
              {/* Route Selector Chips */}
              <div className="flex items-center gap-2 flex-wrap mb-2">
                {activeAccount.routes.map((rt) => (
                  <button
                    key={rt.id}
                    onClick={() => {
                      setSelectedRouteId(rt.id);
                      onUpdateAccount({ ...activeAccount, activeRouteId: rt.id });
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedRouteId === rt.id
                        ? 'bg-cyan-950 border-cyan-500 text-cyan-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {rt.routeName}
                  </button>
                ))}
              </div>

              {currentRoute && routeRisk && (
                <div className="space-y-4">
                  {/* Live Health Assessment Banner for Selected Route */}
                  <div className={`p-4 rounded-xl border ${routeRisk.bg}`}>
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-slate-950/60 shrink-0">
                        <RiskIcon className={`w-6 h-6 ${routeRisk.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold uppercase tracking-wider ${routeRisk.color}`}>
                            {routeRisk.verdict}
                          </span>
                          <span className="text-slate-500">&middot;</span>
                          <span className="text-slate-300 font-mono">{currentRoute.departureTime} Window</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mt-1">
                          {currentRoute.routeName}
                        </h4>
                        <p className="text-slate-300 mt-1 leading-relaxed">
                          {routeRisk.advice}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-slate-300">
                        <strong>Recommended Navigation:</strong> {routeRisk.recommendedDetour}
                      </span>
                      <span className="text-emerald-400 font-mono font-semibold shrink-0">
                        {currentRoute.passesMarketDip && currentDepthCm > 7 ? '+4 min bypass' : 'Direct flow'}
                      </span>
                    </div>
                  </div>

                  {/* Route Itinerary Stops Card */}
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white">Daily Transit Corridors</span>
                      <span className="text-slate-400 font-mono">
                        Dep: {currentRoute.departureTime} &middot; Ret: {currentRoute.returnTime}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 font-mono mb-1">ORIGIN (START)</div>
                        <div className="font-bold text-white text-xs">{currentRoute.origin}</div>
                      </div>

                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 font-mono mb-1">VIA (WAYPOINT)</div>
                        <div className="font-bold text-cyan-400 text-xs">
                          {currentRoute.waypoint || 'Direct Corridor'}
                        </div>
                      </div>

                      <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-[10px] text-slate-400 font-mono mb-1">DESTINATION</div>
                        <div className="font-bold text-white text-xs">{currentRoute.destination}</div>
                      </div>
                    </div>

                    {/* Corridor Waterlogging Intersections */}
                    <div className="pt-2 border-t border-slate-800/80">
                      <div className="text-[11px] text-slate-400 mb-2 font-medium">Corridor Intersection Sensors:</div>
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`px-2 py-1 rounded text-[11px] border font-mono ${
                          currentRoute.passesMarketDip
                            ? (currentDepthCm > 7 ? 'bg-rose-950 text-rose-300 border-rose-800' : 'bg-amber-950 text-amber-300 border-amber-800')
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}>
                          Market Road Dip: {currentRoute.passesMarketDip ? `Intersects (${currentDepthCm.toFixed(1)}cm)` : 'Avoids'}
                        </span>

                        <span className={`px-2 py-1 rounded text-[11px] border font-mono ${
                          currentRoute.passesDividingRoad
                            ? 'bg-amber-950 text-amber-300 border-amber-800'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}>
                          Sec 14/15 Divide: {currentRoute.passesDividingRoad ? 'Intersects' : 'Avoids'}
                        </span>

                        <span className={`px-2 py-1 rounded text-[11px] border font-mono ${
                          currentRoute.passesCivilHospital
                            ? 'bg-amber-950 text-amber-300 border-amber-800'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        }`}>
                          Civil Hospital Link: {currentRoute.passesCivilHospital ? 'Intersects' : 'Avoids'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SMS / WhatsApp Notification Status */}
                  <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-cyan-400" />
                      <span className="text-slate-300">
                        Automatic Flash SMS configured for <strong className="text-white">{activeAccount.phone}</strong> at {currentRoute.departureTime}.
                      </span>
                    </div>
                    <span className="text-emerald-400 font-mono text-[11px] font-semibold">Active</span>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'add_route' && (
            <form onSubmit={handleSaveNewRoute} className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="font-bold text-white text-sm mb-2">Configure New Daily Commute Route</h4>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Route Nickname</label>
                  <input
                    type="text"
                    value={newRoute.routeName || ''}
                    onChange={(e) => setNewRoute({ ...newRoute, routeName: e.target.value })}
                    placeholder="e.g. Aarav School Drop-off & DLF CyberCity"
                    required
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Origin (Home / Start)</label>
                    <input
                      type="text"
                      value={newRoute.origin || ''}
                      onChange={(e) => setNewRoute({ ...newRoute, origin: e.target.value })}
                      placeholder="e.g. Sector 14 Gate 2"
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Waypoint (Via)</label>
                    <input
                      type="text"
                      value={newRoute.waypoint || ''}
                      onChange={(e) => setNewRoute({ ...newRoute, waypoint: e.target.value })}
                      placeholder="e.g. EuroKids School Sector 14"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Destination (Work / Metro)</label>
                    <input
                      type="text"
                      value={newRoute.destination || ''}
                      onChange={(e) => setNewRoute({ ...newRoute, destination: e.target.value })}
                      placeholder="e.g. DLF CyberCity Phase 2"
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Morning Departure Time</label>
                    <input
                      type="text"
                      value={newRoute.departureTime || ''}
                      onChange={(e) => setNewRoute({ ...newRoute, departureTime: e.target.value })}
                      placeholder="e.g. 07:40 AM"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Evening Return Time</label>
                    <input
                      type="text"
                      value={newRoute.returnTime || ''}
                      onChange={(e) => setNewRoute({ ...newRoute, returnTime: e.target.value })}
                      placeholder="e.g. 06:15 PM"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80">
                  <div className="text-slate-300 font-semibold mb-2">
                    Does this route pass through known low-elevation flood zones?
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={newRoute.passesMarketDip}
                        onChange={(e) => setNewRoute({ ...newRoute, passesMarketDip: e.target.checked })}
                        className="rounded accent-cyan-500"
                      />
                      <span>Passes Sector 14 Main Market Underpass / Dip (Primary Node)</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={newRoute.passesDividingRoad}
                        onChange={(e) => setNewRoute({ ...newRoute, passesDividingRoad: e.target.checked })}
                        className="rounded accent-cyan-500"
                      />
                      <span>Passes Sector 14 / Sector 15 Dividing Road</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={newRoute.passesCivilHospital}
                        onChange={(e) => setNewRoute({ ...newRoute, passesCivilHospital: e.target.checked })}
                        className="rounded accent-cyan-500"
                      />
                      <span>Passes Civil Hospital Road Junction</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('routes')}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Save &amp; Activate Daily Route
                </button>
              </div>
            </form>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <h4 className="font-bold text-white text-sm mb-2">Commuter Profile &amp; Vehicle Specifications</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Full Name</label>
                    <input
                      type="text"
                      value={editProfile.name}
                      onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Mobile Number (for SMS Siren)</label>
                    <input
                      type="text"
                      value={editProfile.phone}
                      onChange={(e) => setEditProfile({ ...editProfile, phone: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Vehicle Category</label>
                    <select
                      value={editProfile.vehicleType}
                      onChange={(e) => {
                        const vType = e.target.value as VehicleType;
                        setEditProfile({
                          ...editProfile,
                          vehicleType: vType,
                          exhaustClearanceCm: getVehicleThreshold(vType)
                        });
                      }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="SCOOTER">Two-Wheeler Scooter (7cm limit)</option>
                      <option value="MOTORCYCLE">Two-Wheeler Motorcycle (12cm limit)</option>
                      <option value="HATCHBACK">Hatchback / Sedan (14cm limit)</option>
                      <option value="SUV">Compact / Mid-Size SUV (20cm limit)</option>
                      <option value="PEDESTRIAN">Pedestrian / Cyclist (5cm limit)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Vehicle Model</label>
                    <input
                      type="text"
                      value={editProfile.vehicleModel}
                      onChange={(e) => setEditProfile({ ...editProfile, vehicleModel: e.target.value })}
                      placeholder="e.g. Honda Activa 6G"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-semibold mb-1">Tailpipe Submersion Limit</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.5"
                        value={editProfile.exhaustClearanceCm}
                        onChange={(e) => setEditProfile({ ...editProfile, exhaustClearanceCm: parseFloat(e.target.value) || 7.0 })}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                      />
                      <span className="text-slate-400 font-mono">cm</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                    <input
                      type="checkbox"
                      checked={editProfile.smsAlertsEnabled}
                      onChange={(e) => setEditProfile({ ...editProfile, smsAlertsEnabled: e.target.checked })}
                      className="rounded accent-cyan-500"
                    />
                    <span>Receive automated WhatsApp &amp; SMS alerts if my route is flooded before morning departure</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('routes')}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-semibold rounded-lg shadow-sm"
                >
                  Save Profile Preferences
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-slate-400 text-xs">
            Commuter Intelligence System &middot; Sector 14, Gurugram
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
          >
            Done
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
