export type WaterLevelStatus = 'SAFE' | 'CAUTION' | 'HAZARD';

export interface TelemetryData {
  currentDepthCm: number;
  rateOfRise: number; // cm per minute
  timestamp: number;
  batteryLevel: number;
  wifiRssi: number; // dBm
  tankHeightCm: number;
  pumpActive: boolean;
  buzzerActive: boolean;
  barricadeDeployed: boolean;
  alertBroadcasted: boolean;
}

export interface HistoricalPoint {
  timeStr: string;
  timestamp: number;
  depthCm: number;
  status: WaterLevelStatus;
}

export interface HotspotLocation {
  id: string;
  name: string;
  subZone: string;
  description: string;
  baseDepthCm: number;
  currentDepthCm: number;
  status: WaterLevelStatus;
  elevationMeters: number;
  isSensorNode: boolean;
  potholeRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  bypassRecommendation: string;
  coordinates: { x: number; y: number };
}

export interface PersonaProfile {
  name: string;
  age: number;
  role: string;
  location: string;
  departureTime: string;
  vehicle: string;
  vehicleModel: string;
  exhaustClearanceCm: number;
  destination: string;
  childName: string;
  avatarUrl: string;
}

export interface BlynkConfig {
  authToken: string;
  serverHost: string;
  pinDepth: string;
  pinAlert: string;
  pinPump: string;
  isLiveConnected: boolean;
  lastSyncTime: number | null;
  syncIntervalSec: number;
  autoPolling: boolean;
}

export type VehicleType = 
  | 'SCOOTER'      // 7cm critical threshold (Activa, Jupiter)
  | 'MOTORCYCLE'   // 12cm threshold (Splendor, Pulsar)
  | 'HATCHBACK'    // 14cm threshold (Swift, i20)
  | 'SUV'          // 20cm threshold (Creta, Thar)
  | 'PEDESTRIAN';  // 5cm threshold

export interface CustomRoute {
  id: string;
  routeName: string;
  origin: string;
  waypoint: string;
  destination: string;
  departureTime: string;
  returnTime: string;
  passesMarketDip: boolean;
  passesDividingRoad: boolean;
  passesCivilHospital: boolean;
}

export interface CommuterAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicleType: VehicleType;
  vehicleModel: string;
  exhaustClearanceCm: number;
  routes: CustomRoute[];
  activeRouteId: string;
  smsAlertsEnabled: boolean;
  avatarUrl: string;
}

export interface MunicipalLogEntry {
  id: string;
  timestamp: string;
  action: string;
  operator: string;
  type: 'PUMP' | 'BARRICADE' | 'BROADCAST' | 'DRAIN_CLEAN' | 'CITIZEN_REPORT';
  details: string;
}

export interface WeatherSnapshot {
  temperatureC: number | null;
  rainMmHr: number | null;
  rainProbabilityPct: number | null;
  conditionLabel: string;
  isRaining: boolean;
  isLive: boolean;
  updatedAt: string | null;
}
