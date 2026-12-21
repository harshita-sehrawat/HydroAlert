# 💧 HydroAlert

**IoT urban waterlogging early warning and commuter safety dashboard for Sector 14, Gurugram.**

Syncs live **ESP8266 NodeMCU v3 + HC-SR04** ultrasonic depth readings through **Blynk Cloud** (`V0`/`V1`/`V2`), combines real-time **Open-Meteo** rainfall context, evaluates vehicle-clearance route safety, provides **MCG** municipal pump controls, and includes an interactive **3D circuit model** (`circuit-model.html`).

![IoT](https://img.shields.io/badge/IoT-ESP8266%20%2B%20HC--SR04-0ea5e9?style=flat-square)
![Cloud](https://img.shields.io/badge/Cloud-Blynk%20REST%20API-10b981?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20TypeScript%20%7C%20Vite-6366f1?style=flat-square)
![Styling](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38bdf8?style=flat-square)
![Domain](https://img.shields.io/badge/Smart%20City-Urban%20Safety-f59e0b?style=flat-square)

---

## 🔗 Live Links

- **Main Dashboard:** [HydroAlert Web App](https://ais-pre-u5vpmcc6s5okuuf6rduinv-162189590158.asia-northeast1.run.app)
- **3D Hardware Twin:** [Interactive Circuit Model (`/circuit-model.html`)](https://ais-pre-u5vpmcc6s5okuuf6rduinv-162189590158.asia-northeast1.run.app/circuit-model.html)

---

## 🏷️ Tags & Topics

`iot` · `esp8266` · `hc-sr04` · `blynk` · `urban-flood-monitoring` · `smart-city` · `waterlogging` · `commuter-safety` · `react` · `typescript` · `tailwindcss` · `vite` · `dashboard` · `circuit-simulator`

---

## 🌧️ Problem & Solution

During monsoon downpours in **Sector 14, Gurugram**, low-lying depressions like **Sector 14 Main Market Dip (219.2 m ASL)** flood quickly while elevated corridors like **Old Delhi Road Elevated Bypass (224.8 m ASL)** remain dry. Standard navigation maps show traffic congestion rather than **standing water depth**, leaving low-clearance two-wheelers (such as a Honda Activa 6G with **7.0 cm** exhaust clearance) vulnerable to **engine hydro-lock** and hidden potholes.

**HydroAlert** bridges that gap by pairing a non-contact ultrasonic sensor node with a commuter-first dashboard and municipal dispatch controls:

1. **Sensing:** An overhead **HC-SR04** ultrasonic sensor with an **ESP8266 NodeMCU v3** measures standing water depth without touching muddy drain water.
2. **Sync:** Readings stream to **Blynk Cloud** (`V0` depth, `V1` alert tier, `V2` pump control) and update the web dashboard automatically every 2 seconds.
3. **Action:** Commuters receive vehicle-specific safety verdicts, hands-free voice alerts, and elevated bypass directions, while **MCG** operators can trigger drain pumps, barricades, and SMS alerts.

---

## ✨ Key Features

- **Live Blynk Cloud Integration:** Continuous 2-second REST polling (`blynk.cloud` with regional redirect resolution), saved browser configuration, and bidirectional **MCG Pump (`V2`)** updates.
- **Weather-Reactive Hero Card:** Live Sector 14 Gurugram rainfall and temperature via the **Open-Meteo API**, paired with depth readout, rise rate, siren state, and hands-free **Voice Alert**.
- **Vehicle-Clearance Safety Engine:** Compares water depth against commuter exhaust clearance (e.g., **Meera Sharma — Honda Activa 6G · 7.0 cm** vs. **Rajesh Verma — Maruti Suzuki Swift · 14.0 cm**) with editable routes.
- **Sector 14 Hotspot Map:** Elevation-aware view comparing 5 corridors (`219.2 m` Market Dip vs. `224.8 m` Old Delhi Road Elevated Bypass) with clear detour guidance.
- **Water Trend & Simulation Mode:** Interactive depth-vs-time curve plus a built-in tank slider and preset states for testing without connected hardware.
- **Responsive Mobile Commuter View:** Dedicated mobile layout below `768px` with **Safety**, **Route**, **Citizen Flood Report** (synced to MCG Audit Log), and **SOS** dry-spot guidance.
- **Interactive 3D Circuit Model:** Standalone `/circuit-model.html` walkthrough showing component wiring, pin callouts, and alert sequence simulation.

---

## 📊 Alert Thresholds

| Water Depth | Status | Roadside Indicator | Blynk `V1` | Guidance |
| :--- | :--- | :--- | :---: | :--- |
| **`< 3.0 cm`** | **SAFE** | Green LED (`D5`) | `0` | All Sector 14 routes clear |
| **`3.0 – 7.0 cm`** | **CAUTION** | Yellow LED (`D6`) | `1` | Steady throttle in center lane; watch curbs |
| **`> 7.0 cm`** | **HAZARD** | Red LED (`D7`) + 5V Buzzer (`D8`) | `2` | Scooter hydro-lock risk — use **Old Delhi Road** bypass |

---

## 🧭 App Code Guide (Quick Navigation)

Click any file below to jump straight into that part of the app:

### Core App & Entry Points
| File | What It Does |
| :--- | :--- |
| [`index.html`](./index.html) | Main HTML entry point, page title, SEO description, and keyword tags |
| [`src/main.tsx`](./src/main.tsx) | React root bootstrap |
| [`src/App.tsx`](./src/App.tsx) | Main application state, live **Blynk Cloud** 2s polling loop, Open-Meteo weather fetch, scroll-spy navigation, and responsive desktop/mobile switching |
| [`src/index.css`](./src/index.css) | Tailwind CSS v4 setup and atmospheric rain/storm/prism animations |
| [`public/circuit-model.html`](./public/circuit-model.html) | Standalone interactive **3D hardware twin** & animated signal walkthrough |

### UI Components (`src/components/`)
| File | What It Does |
| :--- | :--- |
| [`Navbar.tsx`](./src/components/Navbar.tsx) | Sticky top navigation with sliding underline, audio mute toggle, route modal trigger, and **Blynk Sync / Live** badge |
| [`SplashIntro.tsx`](./src/components/SplashIntro.tsx) | Animated launch intro screen |
| [`HydroAlertLogo.tsx`](./src/components/HydroAlertLogo.tsx) | Brand logo mark |
| [`StatusHeader.tsx`](./src/components/StatusHeader.tsx) | Weather-reactive atmospheric hero card showing live water depth, rain, rise rate, siren status, and voice alert |
| [`TelemetryGauges.tsx`](./src/components/TelemetryGauges.tsx) | Live water tank gauge, depth slider, preset scenarios, 5-block volume meter, and hardware twin mode toggle |
| [`EmbeddedHardwareTwin.tsx`](./src/components/EmbeddedHardwareTwin.tsx) | Embedded 3-stage ESP8266 + HC-SR04 assembly viewer inside the dashboard |
| [`PersonaSafetyCard.tsx`](./src/components/PersonaSafetyCard.tsx) | Commuter safety verdict, 24-dot hydro-lock risk ring, and 3-step workflow |
| [`VehicleClearanceGraphic.tsx`](./src/components/VehicleClearanceGraphic.tsx) | Visual comparison of water depth against vehicle exhaust clearance |
| [`CommuterRouteModal.tsx`](./src/components/CommuterRouteModal.tsx) | Switch commuter accounts and customize daily routes & vehicle clearance |
| [`SectorMap.tsx`](./src/components/SectorMap.tsx) | Interactive Sector 14 topographical hotspot map and safe bypass indicator |
| [`WaterTrendChart.tsx`](./src/components/WaterTrendChart.tsx) | Smooth Bezier water-depth-vs-time trend chart |
| [`MunicipalPanel.tsx`](./src/components/MunicipalPanel.tsx) | MCG controls for submersible pump (`V2`), barricade beacon, SMS broadcast, and audit log |
| [`MobileSimulatorView.tsx`](./src/components/MobileSimulatorView.tsx) | Dedicated mobile layout (`< 768px`) with Safety, Route, Citizen Report, and SOS tabs |
| [`BlynkConfigModal.tsx`](./src/components/BlynkConfigModal.tsx) | Blynk REST API settings, live connection test, and built-in ESP8266 firmware tab |

### Data, Types & Utilities
| File | What It Does |
| :--- | :--- |
| [`src/data/mockData.ts`](./src/data/mockData.ts) | Sector 14 hotspot coordinates/elevations, commuter profiles, and initial municipal logs |
| [`src/types/index.ts`](./src/types/index.ts) | Shared TypeScript interfaces for telemetry, hotspots, routes, Blynk config, and weather |
| [`src/utils/audio.ts`](./src/utils/audio.ts) | Web Audio API buzzer alarm and alert tone generator |

### Build & Config
| File | What It Does |
| :--- | :--- |
| [`package.json`](./package.json) | Project scripts and npm dependencies |
| [`tsconfig.json`](./tsconfig.json) | TypeScript compiler configuration |
| [`vite.config.ts`](./vite.config.ts) | Vite build and Tailwind CSS plugin configuration |

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide React
- **IoT & Cloud:** ESP8266 NodeMCU v3, HC-SR04 Ultrasonic Sensor, Blynk Cloud REST API (`V0` / `V1` / `V2`), Open-Meteo API
- **Hardware Twin:** Standalone HTML/CSS/JS interactive circuit model (`public/circuit-model.html`)

---

## 👥 Team (Group 4 — PSDT, The NorthCap University, Gurugram)

| Member | Roll No. | Role |
| :--- | :--- | :--- |
| **Harshita** | `26CSU233` | Software, Hardware & Hardware–Software Integration |
| **Amrit Kaur** | `26CSU234` | Submission Content & Documentation Compilation |
| **Komal** | `26CSU240` | Sketching, Wireframing & Visual Design |
| **Karnika** | `26CSU244` | Hardcopy Content (Empathy Map, Mind Map, Mobile Activity & UX Inputs) |
| **Riya Yadav** | `26CSU245` | PSDT Journey (`EDIPT`) Documentation |

---

## 🔒 Security

No real Wi-Fi passwords, Blynk Auth Tokens, or private API keys are committed to this repository; credentials are entered only at runtime or locally.
