import { HotspotLocation, PersonaProfile, MunicipalLogEntry, CommuterAccount } from '../types';
import meeraAvatarImg from '../assets/images/persona_meera_sharma_1794281539645.jpg';

export const INITIAL_COMMUTER_ACCOUNTS: CommuterAccount[] = [
  {
    id: 'user-meera',
    name: 'Meera Sharma',
    phone: '+91 98101 23456',
    email: 'meera.sharma@gurugram-fin.com',
    vehicleType: 'SCOOTER',
    vehicleModel: 'Honda Activa 6G',
    exhaustClearanceCm: 7.0,
    smsAlertsEnabled: true,
    avatarUrl: meeraAvatarImg,
    activeRouteId: 'route-meera-morning',
    routes: [
      {
        id: 'route-meera-morning',
        routeName: 'Morning School & CyberCity Commute',
        origin: 'Sector 14 Residential Block A',
        waypoint: 'EuroKids Preschool Sector 14',
        destination: 'DLF CyberCity Phase 2',
        departureTime: '07:40 AM',
        returnTime: '06:15 PM',
        passesMarketDip: true,
        passesDividingRoad: false,
        passesCivilHospital: false
      },
      {
        id: 'route-meera-alt',
        routeName: 'Safe Old Delhi Road Detour',
        origin: 'Sector 14 Residential Block A',
        waypoint: 'Old Delhi Road Elevated Flyover',
        destination: 'DLF CyberCity Phase 2',
        departureTime: '07:44 AM',
        returnTime: '06:30 PM',
        passesMarketDip: false,
        passesDividingRoad: false,
        passesCivilHospital: false
      }
    ]
  },
  {
    id: 'user-rajesh',
    name: 'Rajesh Verma',
    phone: '+91 99580 87654',
    email: 'rajesh.verma@delhi-hosp.org',
    vehicleType: 'HATCHBACK',
    vehicleModel: 'Maruti Suzuki Swift (Petrol)',
    exhaustClearanceCm: 14.0,
    smsAlertsEnabled: true,
    avatarUrl: '',
    activeRouteId: 'route-rajesh-hosp',
    routes: [
      {
        id: 'route-rajesh-hosp',
        routeName: 'Civil Hospital Emergency Access',
        origin: 'Sector 14 Market Gate 2',
        waypoint: 'Civil Hospital Road Junction',
        destination: 'Civil Hospital Main Block',
        departureTime: '08:15 AM',
        returnTime: '05:30 PM',
        passesMarketDip: false,
        passesDividingRoad: false,
        passesCivilHospital: true
      }
    ]
  }
];

export const INITIAL_PERSONA: PersonaProfile = {
  name: "Meera Sharma",
  age: 34,
  role: "Working Mother & Financial Analyst",
  location: "Sector 14 (Near HUDA Market), Gurugram",
  departureTime: "07:40 AM Daily Commute",
  vehicle: "Two-Wheeler",
  vehicleModel: "Honda Activa 6G (110cc)",
  exhaustClearanceCm: 7.0, // Water above 7cm causes exhaust backflow & hydro-lock
  destination: "Sector 14 School Drop-off ➔ DLF CyberCity Phase 2",
  childName: "Aarav (Age 6)",
  avatarUrl: meeraAvatarImg,
};

export const HOTSPOT_LOCATIONS: HotspotLocation[] = [
  {
    id: "sec14-market",
    name: "Sector 14 Main Market Dip",
    subZone: "Zone 1 · Primary Basin",
    description: "Lowest topographical depression in Sector 14. Water accumulates rapidly from market parking runoff, concealing broken asphalt and drainage grates.",
    baseDepthCm: 8.4,
    currentDepthCm: 8.4,
    status: "HAZARD",
    elevationMeters: 219.2,
    isSensorNode: true,
    potholeRisk: "HIGH",
    bypassRecommendation: "Strictly avoid for 2-wheelers. Divert via Old Delhi Road elevated corridor.",
    coordinates: { x: 42, y: 55 }
  },
  {
    id: "sec14-15-divide",
    name: "Sector 14/15 Dividing Road",
    subZone: "Zone 2 · Sector Dividing Corridor",
    description: "Approach road to Sector 15 underpass. Submerged storm drains cause slow accumulation during heavy rainfall.",
    baseDepthCm: 4.8,
    currentDepthCm: 4.8,
    status: "CAUTION",
    elevationMeters: 221.0,
    isSensorNode: false,
    potholeRisk: "MEDIUM",
    bypassRecommendation: "Proceed with caution. Keep constant throttle in center lane; avoid submerged curbs.",
    coordinates: { x: 68, y: 40 }
  },
  {
    id: "civil-hosp-road",
    name: "Civil Hospital Road Junction",
    subZone: "Zone 3 · Medical Corridor",
    description: "Access route towards Civil Hospital. Runoff from old drainage causes localized puddling up to 3.5cm.",
    baseDepthCm: 3.2,
    currentDepthCm: 3.2,
    status: "CAUTION",
    elevationMeters: 222.1,
    isSensorNode: false,
    potholeRisk: "MEDIUM",
    bypassRecommendation: "Passable for four-wheelers. Two-wheelers should ride slow at <15 km/h.",
    coordinates: { x: 30, y: 25 }
  },
  {
    id: "old-delhi-bypass",
    name: "Old Delhi Road Elevated Bypass",
    subZone: "Zone 4 · Elevated Alternate",
    description: "Raised road embankment with functioning culverts. Recommended primary bypass during monsoon downpours.",
    baseDepthCm: 1.1,
    currentDepthCm: 1.1,
    status: "SAFE",
    elevationMeters: 224.8,
    isSensorNode: false,
    potholeRisk: "LOW",
    bypassRecommendation: "RECOMMENDED SAFE DETOUR: Fully passable for two-wheelers with zero hydro-lock risk.",
    coordinates: { x: 82, y: 72 }
  },
  {
    id: "kataria-chowk",
    name: "Atul Kataria Chowk Feeder",
    subZone: "Zone 5 · Transit Junction",
    description: "Connects Sector 14 to MG Road metro link. Slight pooling along outer service lane.",
    baseDepthCm: 2.3,
    currentDepthCm: 2.3,
    status: "SAFE",
    elevationMeters: 223.4,
    isSensorNode: false,
    potholeRisk: "LOW",
    bypassRecommendation: "Normal transit conditions. Flyover approach is dry.",
    coordinates: { x: 20, y: 78 }
  }
];

export const INITIAL_MUNICIPAL_LOGS: MunicipalLogEntry[] = [
  {
    id: "log-1",
    timestamp: "07:22 AM",
    action: "Automated Submersible Pump #1 Engaged",
    operator: "MCG Telemetry Gateway",
    type: "PUMP",
    details: "Sensor node detected water depth exceeding 7.0cm threshold. Pump #1 output: 850 L/min."
  },
  {
    id: "log-2",
    timestamp: "07:25 AM",
    action: "Hazard Barricade Warning Beacon Deployed",
    operator: "Automated Road Safety System",
    type: "BARRICADE",
    details: "Sector 14 Market Dip entry visual LED strobe activated to divert low-clearance scooters."
  },
  {
    id: "log-3",
    timestamp: "07:31 AM",
    action: "Community WhatsApp & SMS Flash Alert Sent",
    operator: "MCG Control Room (Sector 34)",
    type: "BROADCAST",
    details: "Broadcasted alert to 1,420 registered commuters in Sector 14 radius: 'Use Old Delhi Road Bypass'."
  }
];

export const HARDWARE_SPECS = {
  microcontroller: "ESP8266 NodeMCU v3 (Tensilica L106 32-bit, 80MHz, Wi-Fi 802.11 b/g/n)",
  sensor: "HC-SR04 Ultrasonic Ranging Sensor (2cm to 400cm range, 3mm resolution)",
  indicators: [
    { name: "Green LED", pin: "GPIO14 (D5)", trigger: "Water Depth < 3.0 cm", status: "SAFE" },
    { name: "Yellow LED", pin: "GPIO12 (D6)", trigger: "Water Depth 3.0 cm – 7.0 cm", status: "CAUTION" },
    { name: "Red LED", pin: "GPIO13 (D7)", trigger: "Water Depth > 7.0 cm", status: "HAZARD" },
    { name: "Active Buzzer (5V)", pin: "GPIO15 (D8)", trigger: "Emergency Alarm when Depth > 7.0 cm", status: "AUDIBLE WARNING" }
  ],
  tankDimensions: {
    heightCm: 20.0,
    widthCm: 15.0,
    lengthCm: 15.0,
    material: "Transparent Laser-Cut Acrylic"
  },
  team: [
    {
      name: "Karnika & Amrit",
      role: "Hardware & Physical Assembly",
      contribution: "Breadboard circuit wiring, HC-SR04 acrylic tank alignment, 220Ω resistor calculation, and 5V rail stability."
    },
    {
      name: "Riya Yadav",
      role: "Firmware & Embedded Systems",
      contribution: "Arduino C++ coding, median filtering on ultrasonic pulse echo to eliminate water ripple noise, and Wi-Fi state handling."
    },
    {
      name: "Harshita & Komal",
      role: "Blynk Cloud Architecture & System Integration",
      contribution: "Blynk Cloud REST API endpoints, Virtual Pin mapping (V0: Depth, V1: Level, V2: Pump), web integration, and calibration testing."
    }
  ]
};
