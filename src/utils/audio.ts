// Web Audio API synthesizer for the physical 5V active buzzer on ESP8266 breadboard
class BuzzerSoundController {
  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private intervalId: number | null = null;
  private isMuted: boolean = false;
  private isBeeping: boolean = false;

  private initContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stop();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  // Plays a single alert chirp (for button feedback or status change)
  public playChirp(freq = 2400, durationMs = 120) {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.audioCtx) return;

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + durationMs / 1000);
    } catch {
      // AudioContext policy handled gracefully
    }
  }

  // Starts recurring hardware buzzer alarm (hazard warning >7cm)
  public startAlarm() {
    if (this.isMuted || this.isBeeping) return;
    this.isBeeping = true;

    // Pulse buzzer every 450ms (simulating ESP8266 digitalWrite(BUZZER_PIN, HIGH/LOW))
    this.playChirp(2600, 180);
    this.intervalId = window.setInterval(() => {
      if (this.isMuted) {
        this.stop();
        return;
      }
      this.playChirp(2600, 180);
    }, 450);
  }

  public stop() {
    this.isBeeping = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.oscillator) {
      try {
        this.oscillator.stop();
      } catch {
        // Safe ignore
      }
      this.oscillator = null;
    }
  }
}

export const buzzerSound = new BuzzerSoundController();
