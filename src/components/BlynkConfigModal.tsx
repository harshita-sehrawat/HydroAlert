import React, { useState, useEffect } from 'react';
import { BlynkConfig } from '../types';
import { Radio, Check, X, Copy, RefreshCw, Code2 } from 'lucide-react';
import { motion } from 'motion/react';

export interface BlynkTestResult {
  ok: boolean;
  depthCm?: number;
  hardwareOnline?: boolean;
  resolvedHost?: string;
}

interface BlynkConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BlynkConfig;
  onSaveConfig: (newConfig: BlynkConfig) => void;
  onTestFetch: (token: string, pin: string, serverHost?: string) => Promise<BlynkTestResult>;
}

export const BlynkConfigModal: React.FC<BlynkConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onTestFetch
}) => {
  const [formData, setFormData] = useState<BlynkConfig>({ ...config });
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'config' | 'firmware'>('config');

  useEffect(() => {
    if (isOpen) {
      setFormData({ ...config });
      setTestStatus(config.isLiveConnected ? 'success' : 'idle');
      setStatusMessage(
        config.isLiveConnected
          ? `Live auto-sync active on ${config.serverHost} (${config.pinDepth}) every ${config.syncIntervalSec}s.`
          : ''
      );
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setStatusMessage(`Querying Blynk Cloud REST API (${formData.serverHost || 'blynk.cloud'})...`);
    try {
      const res = await onTestFetch(formData.authToken, formData.pinDepth, formData.serverHost);
      if (res.ok) {
        const nextHost = res.resolvedHost || formData.serverHost;
        setFormData((prev) => ({
          ...prev,
          serverHost: nextHost,
          isLiveConnected: true,
          autoPolling: true
        }));
        setTestStatus('success');
        setStatusMessage(
          `Synced! Current reading on ${formData.pinDepth}: ${res.depthCm?.toFixed(1)} cm · ESP8266 is ${
            res.hardwareOnline ? 'ONLINE' : 'offline (showing last saved value)'
          } (${nextHost}).`
        );
      } else {
        setTestStatus('failed');
        setStatusMessage('Could not reach Blynk Cloud device or token invalid. Check Auth Token and try again.');
      }
    } catch {
      setTestStatus('failed');
      setStatusMessage('Blynk API request timed out. Verify your Auth Token and internet connection.');
    }
  };

  const handleSave = () => {
    const cleanToken = formData.authToken.trim();
    onSaveConfig({
      ...formData,
      authToken: cleanToken,
      autoPolling: Boolean(cleanToken) && formData.autoPolling
    });
    onClose();
  };

  const sampleArduinoCode = `// ESP8266 NodeMCU Firmware for HydroAlert
// Developed by Riya Yadav · Hardware by Karnika & Amrit
// Blynk Cloud Integration by Harshita & Komal

#define BLYNK_TEMPLATE_ID "TMPL_HYDROALERT"
#define BLYNK_TEMPLATE_NAME "HydroAlert"
#define BLYNK_AUTH_TOKEN "${formData.authToken || 'YOUR_BLYNK_AUTH_TOKEN'}"
#define BLYNK_PRINT Serial

#include <ESP8266WiFi.h>
#include <BlynkSimpleEsp8266.h>

char auth[] = BLYNK_AUTH_TOKEN;
char ssid[] = "YOUR_WIFI_SSID";   // Must be 2.4 GHz Wi-Fi
char pass[] = "YOUR_WIFI_PASS";

const int TRIG_PIN = D1;  // GPIO5
const int ECHO_PIN = D2;  // GPIO4
const int LED_GREEN = D5; // GPIO14 (<3cm)
const int LED_YELLOW = D6;// GPIO12 (3-7cm)
const int LED_RED = D7;   // GPIO13 (>7cm)
const int BUZZER_PIN = D8;// GPIO15 (5V Buzzer)

const float TANK_HEIGHT_CM = 20.0;
BlynkTimer timer;

void readUltrasonic() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  float distanceCm = (duration * 0.0343) / 2.0;
  float waterDepthCm = TANK_HEIGHT_CM - distanceCm;
  if (waterDepthCm < 0) waterDepthCm = 0;

  // Virtual Pin V0: Depth in cm
  Blynk.virtualWrite(V0, waterDepthCm);

  // Hardware LED & Buzzer Logic
  if (waterDepthCm < 3.0) {
    digitalWrite(LED_GREEN, HIGH);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    Blynk.virtualWrite(V1, 0); // Safe
  } else if (waterDepthCm <= 7.0) {
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, HIGH);
    digitalWrite(LED_RED, LOW);
    digitalWrite(BUZZER_PIN, LOW);
    Blynk.virtualWrite(V1, 1); // Caution
  } else {
    digitalWrite(LED_GREEN, LOW);
    digitalWrite(LED_YELLOW, LOW);
    digitalWrite(LED_RED, HIGH);
    digitalWrite(BUZZER_PIN, HIGH); // Alarm!
    Blynk.virtualWrite(V1, 2); // Hazard
  }
}

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_GREEN, OUTPUT);
  pinMode(LED_YELLOW, OUTPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Blynk.begin(auth, ssid, pass);
  timer.setInterval(2000L, readUltrasonic);
}

void loop() {
  Blynk.run();
  timer.run();
}`;

  const copyCode = () => {
    navigator.clipboard.writeText(sampleArduinoCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Radio className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Blynk IoT Hardware Cloud Integration
              </h3>
              <p className="text-xs text-slate-400">
                Sync live telemetry from your ESP8266 + HC-SR04 breadboard or use simulation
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

        {/* Modal Tabs */}
        <div className="flex items-center px-5 pt-3 border-b border-slate-800 bg-slate-950/40 gap-4 text-xs">
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-2.5 font-medium transition-colors border-b-2 ${
              activeTab === 'config'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Blynk REST API Settings
          </button>
          <button
            onClick={() => setActiveTab('firmware')}
            className={`pb-2.5 font-medium transition-colors border-b-2 flex items-center gap-1.5 ${
              activeTab === 'firmware'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>ESP8266 Arduino Firmware</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'config' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Blynk Auth Token
                </label>
                <input
                  type="text"
                  value={formData.authToken}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormData({
                      ...formData,
                      authToken: val,
                      autoPolling: val.trim().length > 0 ? (formData.authToken.trim().length === 0 ? true : formData.autoPolling) : false
                    });
                  }}
                  placeholder="e.g. 7d8f9a2b0c1e4f3a9b8c7d6e5f4a3b2c"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Obtained from your Blynk Cloud web console Device Info or email invitation.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Blynk Cloud Server Host
                  </label>
                  <input
                    type="text"
                    value={formData.serverHost}
                    onChange={(e) => setFormData({ ...formData, serverHost: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Polling Interval (Seconds)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={formData.syncIntervalSec}
                    onChange={(e) => setFormData({ ...formData, syncIntervalSec: parseInt(e.target.value) || 2 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Pin V0 (Depth)
                  </label>
                  <input
                    type="text"
                    value={formData.pinDepth}
                    onChange={(e) => setFormData({ ...formData, pinDepth: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white text-center focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Pin V1 (Alert Level)
                  </label>
                  <input
                    type="text"
                    value={formData.pinAlert}
                    onChange={(e) => setFormData({ ...formData, pinAlert: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white text-center focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Pin V2 (MCG Pump)
                  </label>
                  <input
                    type="text"
                    value={formData.pinPump}
                    onChange={(e) => setFormData({ ...formData, pinPump: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white text-center focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Auto-polling toggle */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-950/70 border border-slate-800 cursor-pointer">
                <div>
                  <div className="text-xs font-semibold text-slate-200">
                    Continuous Live Hardware Sync
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Automatically updates dashboard every {formData.syncIntervalSec}s from your ESP8266
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={formData.autoPolling}
                  onChange={(e) => setFormData({ ...formData, autoPolling: e.target.checked })}
                  className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
                />
              </label>

              {/* Test Connection Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testStatus === 'testing'}
                  className="w-full py-2 px-3 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testStatus === 'testing' ? 'animate-spin' : ''}`} />
                  <span>{testStatus === 'testing' ? 'Testing Blynk Connection...' : 'Test Blynk REST API Sync'}</span>
                </button>
              </div>

              {/* Status feedback banner */}
              {statusMessage && (
                <div className={`p-3 rounded-lg border text-xs ${
                  testStatus === 'success'
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : testStatus === 'failed'
                    ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}>
                  {statusMessage}
                </div>
              )}
            </>
          ) : (
            /* Firmware Tab */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Written by Riya Yadav for ESP8266 NodeMCU v3 + HC-SR04
                </span>
                <button
                  onClick={copyCode}
                  className="px-2.5 py-1 text-xs font-medium text-cyan-300 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800 rounded flex items-center gap-1 transition-colors"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
                </button>
              </div>

              <pre className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto max-h-[300px]">
                {sampleArduinoCode}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-mono">
            {formData.authToken ? 'Auth configured' : 'Using simulation mode'}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors"
            >
              Save Configuration
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
