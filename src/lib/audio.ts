/**
 * WebCraft Studio — Cinematic Audio Engine
 * - Defaults to ON: attempts autoplay immediately on load, and if the browser blocks unmuted autoplay,
 *   seamlessly fades in on the visitor's very first click, tap, or keypress anywhere on the site.
 * - If the visitor clicks the SOUND button to mute, stays muted until they turn it back on.
 * - Routes playback through a Web Audio AnalyserNode for real-time 3D visual reactivity.
 */

type Listener = (playing: boolean) => void;

class StudioAudio {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private gainNode: GainNode | null = null;
  private playing = false;
  private userMuted = false;
  private armed = false;
  private listeners = new Set<Listener>();
  private smoothEnergy = 0;

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    fn(this.playing);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.playing));
  }

  isPlaying() {
    return this.playing;
  }

  /** Returns normalized bass/low-mid music energy (0..1) for real-time 3D reactivity. */
  getEnergy() {
    if (!this.playing || !this.analyser || !this.freqData) {
      this.smoothEnergy *= 0.9;
      return this.smoothEnergy;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    const bins = Math.min(16, this.freqData.length);
    for (let i = 0; i < bins; i++) sum += this.freqData[i];
    const raw = sum / (bins * 255);
    this.smoothEnergy += (raw - this.smoothEnergy) * 0.18;
    return this.smoothEnergy;
  }

  /** Called once on app mount: starts music automatically unless the user muted it. */
  initAutoPlay() {
    if (this.armed) return;
    this.armed = true;

    if (sessionStorage.getItem('wc_muted') === '1') {
      this.userMuted = true;
      return;
    }

    const unlock = (e: Event) => {
      if (this.userMuted || this.playing) {
        cleanup();
        return;
      }
      // Don't double-trigger if the click was on the sound toggle button itself
      if ((e.target as HTMLElement)?.closest?.('.audio-btn')) return;
      this.start().then((ok) => {
        if (ok) cleanup();
      });
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      window.removeEventListener('touchend', unlock, true);
    };

    // Try immediate autoplay first; if browser blocks, unlock on very first interaction
    this.start().then((ok) => {
      if (!ok && !this.userMuted) {
        window.addEventListener('pointerdown', unlock, true);
        window.addEventListener('keydown', unlock, true);
        window.addEventListener('touchend', unlock, true);
      }
    });
  }

  async toggle() {
    if (this.playing) {
      this.userMuted = true;
      sessionStorage.setItem('wc_muted', '1');
      this.stop();
    } else {
      this.userMuted = false;
      sessionStorage.removeItem('wc_muted');
      await this.start();
    }
    return this.playing;
  }

  private ensureGraph() {
    if (this.audioEl) return;

    const el = new Audio('/audio/ambient.mp3');
    el.loop = true;
    el.preload = 'auto';
    el.crossOrigin = 'anonymous';
    this.audioEl = el;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const src = ctx.createMediaElementSource(el);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.82;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);

    src.connect(analyser);
    analyser.connect(gain);
    gain.connect(ctx.destination);

    this.ctx = ctx;
    this.analyser = analyser;
    this.freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    this.gainNode = gain;
  }

  async start(): Promise<boolean> {
    if (this.playing) return true;
    this.ensureGraph();

    try {
      if (this.ctx?.state === 'suspended') {
        await this.ctx.resume();
      }
      if (this.audioEl) {
        await this.audioEl.play();
      }
    } catch {
      this.playing = false;
      this.emit();
      return false;
    }

    this.playing = true;
    this.emit();

    if (this.ctx && this.gainNode) {
      const now = this.ctx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(Math.max(0.0001, this.gainNode.gain.value), now);
      this.gainNode.gain.linearRampToValueAtTime(0.45, now + 1.4);
    }
    return true;
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    this.emit();

    if (this.ctx && this.gainNode && this.audioEl) {
      const now = this.ctx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
      this.gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.5);
      const el = this.audioEl;
      setTimeout(() => {
        if (!this.playing) el.pause();
      }, 550);
    } else if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  /** Ultra-subtle cinematic UI click tick while audio is active. */
  playTick() {
    if (!this.playing || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.04);
    env.gain.setValueAtTime(0.05, t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    osc.connect(env);
    env.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}

export const studioAudio = new StudioAudio();
