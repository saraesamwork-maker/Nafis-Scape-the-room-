import { SpotFurnitureKind } from '../types/game';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  // Ambient horror/mystery audio graph handles
  private ambienceActive = false;
  private ambienceMaster: GainNode | null = null;
  private ambienceNodes: AudioNode[] = [];
  private ambienceIntervalId: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getActiveContext(): AudioContext | null {
    if (this.muted) return null;
    return this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ambienceMaster && this.ctx) {
      const target = muted ? 0.0001 : 0.14;
      this.ambienceMaster.gain.cancelScheduledValues(this.ctx.currentTime);
      this.ambienceMaster.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
    }
    if (!muted && this.ambienceActive && this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Starts a creepy, thrilling escape-room horror/suspense background soundscape
   * (deep breathing sub-drone + eerie wind + tense heartbeat pulse + occasional chime).
   */
  public startAmbience(): void {
    if (this.ambienceActive) {
      if (!this.muted && this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambienceActive = true;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0.0001 : 0.14;
    master.connect(ctx.destination);
    this.ambienceMaster = master;

    // 1. Dark detuned sub-drone (A1 55Hz + 56.8Hz) through swept lowpass filter
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 175;
    droneFilter.Q.value = 3.2;
    droneFilter.connect(master);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55;
    const osc1Gain = ctx.createGain();
    osc1Gain.gain.value = 0.22;
    osc1.connect(osc1Gain).connect(droneFilter);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 56.7;
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.28;
    osc2.connect(osc2Gain).connect(droneFilter);

    // Slow eerie filter LFO
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain).connect(droneFilter.frequency);

    // 2. Soft eerie room wind (filtered noise buffer)
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 380;
    windFilter.Q.value = 2.4;

    const windGain = ctx.createGain();
    windGain.gain.value = 0.08;
    noiseSrc.connect(windFilter).connect(windGain).connect(master);

    osc1.start();
    osc2.start();
    lfo.start();
    noiseSrc.start();

    this.ambienceNodes = [osc1, osc2, lfo, noiseSrc, droneFilter, windFilter, master];

    // 3. Tense heartbeat / clock-pulse + occasional eerie minor bell stinger
    let beatCount = 0;
    this.ambienceIntervalId = window.setInterval(() => {
      if (this.muted || !this.ambienceActive || !this.ctx || !this.ambienceMaster) return;
      if (this.ctx.state !== 'running') return;

      beatCount++;
      const now = this.ctx.currentTime;

      // Double tense heartbeat thud every ~2.4s
      this.triggerPulse(now, 64, 0.14, 0.22);
      this.triggerPulse(now + 0.24, 52, 0.16, 0.15);

      // Every 3rd cycle, add a haunting mystery harmonic note
      if (beatCount % 3 === 0) {
        const eerieNotes = [220, 261.63, 277.18, 329.63, 311.13];
        const note = eerieNotes[beatCount % eerieNotes.length];
        const bell = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(note, now + 0.4);
        bellGain.gain.setValueAtTime(0.0001, now + 0.4);
        bellGain.gain.exponentialRampToValueAtTime(0.07, now + 0.46);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.1);
        bell.connect(bellGain).connect(this.ambienceMaster);
        bell.start(now + 0.4);
        bell.stop(now + 2.15);
      }
    }, 2400);
  }

  private triggerPulse(startTime: number, freq: number, dur: number, vol: number): void {
    if (!this.ctx || !this.ambienceMaster) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(28, startTime + dur);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.exponentialRampToValueAtTime(vol, startTime + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    osc.connect(g).connect(this.ambienceMaster);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
  }

  public stopAmbience(): void {
    this.ambienceActive = false;
    if (this.ambienceIntervalId !== null) {
      window.clearInterval(this.ambienceIntervalId);
      this.ambienceIntervalId = null;
    }
    for (const node of this.ambienceNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped audio nodes
      }
    }
    this.ambienceNodes = [];
    this.ambienceMaster = null;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number
  ): void {
    const ctx = this.getActiveContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseBurst(duration: number, filterFreq: number, volume = 0.08, delay = 0): void {
    const ctx = this.getActiveContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  public click(): void {
    this.playTone(520, 0.06, 'triangle', 0.05);
  }

  public playDialTick(): void {
    this.playTone(980, 0.035, 'square', 0.045);
  }

  public playPadlockSnap(): void {
    this.playTone(210, 0.08, 'triangle', 0.1, 0, 90);
    this.playTone(620, 0.14, 'sine', 0.08, 0.05, 880);
  }

  /**
   * Plays realistic opening / unlatching sound matching the exact furniture spot.
   */
  public playSpotOpenSound(kind: SpotFurnitureKind): void {
    switch (kind) {
      case 'safe':
        // Metallic vault dial ticks + heavy steel bolt clunk
        this.playTone(1050, 0.03, 'square', 0.04, 0);
        this.playTone(1180, 0.03, 'square', 0.04, 0.07);
        this.playTone(1320, 0.03, 'square', 0.045, 0.14);
        this.playTone(115, 0.24, 'triangle', 0.13, 0.22, 58);
        this.playNoiseBurst(0.18, 420, 0.07, 0.22);
        break;

      case 'door':
        // Heavy wooden/iron door creak + metallic latch
        this.playTone(460, 0.05, 'square', 0.05, 0);
        this.playTone(235, 0.42, 'sawtooth', 0.045, 0.05, 138);
        this.playNoiseBurst(0.32, 290, 0.06, 0.08);
        break;

      case 'chest':
        // Creaking chest lid + iron clasp snap
        this.playTone(340, 0.06, 'triangle', 0.07, 0, 210);
        this.playTone(195, 0.34, 'sawtooth', 0.04, 0.06, 125);
        this.playNoiseBurst(0.25, 340, 0.055, 0.07);
        break;

      case 'bookshelf':
      case 'cabinet':
        // Secret wood & stone sliding mechanism
        this.playNoiseBurst(0.4, 210, 0.09, 0);
        this.playTone(110, 0.38, 'triangle', 0.1, 0.03, 72);
        break;

      case 'console':
        // Electrical relay hum + digital wake
        this.playTone(280, 0.18, 'sine', 0.06, 0, 560);
        this.playTone(720, 0.16, 'triangle', 0.06, 0.14);
        break;

      case 'lamp':
        // Glass lantern chime + brass switch click
        this.playTone(880, 0.04, 'square', 0.04, 0);
        this.playTone(587.33, 0.25, 'sine', 0.07, 0.04, 783.99);
        break;

      case 'clock':
        // Grandfather clock chime + tick-tock resonance
        this.playTone(720, 0.04, 'triangle', 0.05, 0);
        this.playTone(392, 0.45, 'sine', 0.09, 0.05);
        this.playTone(329.63, 0.55, 'sine', 0.08, 0.2);
        break;

      case 'mirror':
        // Shimmering eerie glass chord
        this.playTone(523.25, 0.35, 'sine', 0.06, 0, 554.37);
        this.playTone(659.25, 0.4, 'sine', 0.06, 0.07, 698.46);
        break;

      case 'globe':
        // Rotating brass gear whirr + chime
        this.playNoiseBurst(0.28, 380, 0.05, 0);
        this.playTone(440, 0.24, 'triangle', 0.06, 0.08, 523.25);
        break;

      case 'alcove':
        // Deep stone secret recess grind
        this.playNoiseBurst(0.42, 175, 0.09, 0);
        this.playTone(105, 0.4, 'triangle', 0.1, 0.02, 68);
        break;

      case 'exit':
        // Grand stone gate unsealing resonance
        this.playNoiseBurst(0.48, 160, 0.1, 0);
        this.playTone(130, 0.45, 'triangle', 0.11, 0.02, 85);
        this.playTone(392, 0.3, 'sine', 0.08, 0.22);
        break;

      default:
        // Desk drawer / pedestal reveal
        this.playNoiseBurst(0.2, 520, 0.05, 0);
        this.playTone(330, 0.18, 'triangle', 0.07, 0.05, 440);
        break;
    }
  }

  public playLockedGateRattle(): void {
    // Heavy locked iron gate rattle
    this.playTone(110, 0.12, 'sawtooth', 0.08, 0, 68);
    this.playTone(95, 0.14, 'sawtooth', 0.08, 0.14, 58);
    this.playNoiseBurst(0.18, 220, 0.08, 0.02);
  }

  public clueFound(): void {
    this.playTone(523.25, 0.14, 'sine', 0.07, 0);
    this.playTone(659.25, 0.18, 'sine', 0.07, 0.08);
  }

  public unlockSuccess(): void {
    this.playTone(440, 0.12, 'triangle', 0.08, 0);
    this.playTone(554.37, 0.12, 'triangle', 0.08, 0.09);
    this.playTone(659.25, 0.22, 'triangle', 0.09, 0.18);
  }

  public doorOpen(): void {
    this.playTone(220, 0.25, 'triangle', 0.09, 0);
    this.playTone(329.63, 0.22, 'sine', 0.08, 0.12);
    this.playTone(440, 0.28, 'sine', 0.09, 0.24);
    this.playTone(659.25, 0.4, 'sine', 0.08, 0.36);
  }

  public wrongAnswer(): void {
    this.playTone(190, 0.16, 'sawtooth', 0.05, 0);
    this.playTone(155, 0.22, 'sawtooth', 0.05, 0.12);
  }

  public victoryFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.32, 'triangle', 0.09, idx * 0.11);
    });
  }
}

export const soundEngine = new SoundEngine();
