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
- **Vercel Deployment:** *(Add your Vercel URL here once deployed)*

---

## 🏷️ Tags & Topics

`iot` · `esp8266` · `hc-sr04` · `blynk` · `urban-flood-monitoring` · `smart-city` · `waterlogging` · `commuter-safety` · `react` · `typescript` · `tailwindcss` · `vite` · `dashboard` · `circuit-simulator`

---

## 📸 Preview

Add your screenshots to the [`/screenshots`](./screenshots) folder (`dashboard.png`, `hotspot-map.png`, `circuit-model.png`, `hardware-setup.jpg`) and link them here directly via GitHub's README editor.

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

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide React
- **IoT & Cloud:** ESP8266 NodeMCU v3, HC-SR04 Ultrasonic Sensor, Blynk Cloud REST API (`V0` / `V1` / `V2`), Open-Meteo API
- **Hardware Twin:** Standalone HTML/CSS/JS interactive circuit model (`public/circuit-model.html`)

---

## 📁 Project Structure

- `index.html` — App entry point, SEO description, OpenGraph metadata, and keyword tags
- `public/circuit-model.html` — Interactive 3D hardware twin & signal walkthrough
- `src/` — React components, telemetry state, Blynk Cloud polling, hotspot data, and audio alerts
- `screenshots/` — Folder for dashboard, map, circuit model, and hardware prototype images
- `.env.example` — Template for environment variable names (no secrets)

---

## 🚀 Getting Started

1. Clone the repository and open the folder.
2. Install dependencies with `npm install`.
3. Start the local server with `npm run dev` and open `http://localhost:3000`.
4. To connect live hardware, click **Blynk Sync** in the navbar, enter your **Blynk Auth Token** inside **Blynk REST API Settings**, test the sync, and save. *(Firmware setup instructions are built directly into the **ESP8266 Arduino Firmware** tab inside that modal.)*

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

No real Wi-Fi passwords, Blynk Auth Tokens, or private API keys are committed to this repository.
