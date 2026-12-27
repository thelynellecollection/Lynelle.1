export interface RadioChannel {
  id: string;
  name: string;
  mood: string;
  bpm: number;
  chords: number[][];
  arpScale: number[];
  waveform: OscillatorType;
  padWaveform: OscillatorType;
  filterCutoff: number;
  arpRate: number;
}

export const LUXURY_RADIO_CHANNELS: RadioChannel[] = [
  {
    id: 'midnight-champagne',
    name: 'Midnight Champagne Lounge',
    mood: 'Warm Rhodes chords & silk late-night salon',
    bpm: 64,
    // Fmaj9 -> Dm9 -> Bbmaj9 -> C13 (frequencies in Hz)
    chords: [
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 329.63, 349.23],
      [116.54, 174.61, 220.0, 261.63, 293.66],
      [130.81, 196.0, 233.08, 293.66, 329.63],
    ],
    arpScale: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    waveform: 'sine',
    padWaveform: 'triangle',
    filterCutoff: 950,
    arpRate: 0.5,
  },
  {
    id: 'botanical-harp',
    name: 'Botanical Spa Harp & Strings',
    mood: 'Delicate concert harp over velvet pads',
    bpm: 56,
    // Cmaj9 -> Am9 -> Fmaj7 -> G6/9
    chords: [
      [130.81, 196.0, 246.94, 293.66, 329.63],
      [110.0, 164.81, 196.0, 246.94, 261.63],
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 329.63, 440.0],
    ],
    arpScale: [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51],
    waveform: 'triangle',
    padWaveform: 'sine',
    filterCutoff: 1350,
    arpRate: 0.25,
  },
  {
    id: 'parlor-nocturne',
    name: 'Parlor Grand Piano Nocturne',
    mood: 'Unhurried felt-piano chords in evening light',
    bpm: 52,
    // Ebmaj9 -> Cm9 -> Abmaj7 -> Bb9sus4
    chords: [
      [155.56, 196.0, 233.08, 293.66, 349.23],
      [130.81, 155.56, 196.0, 233.08, 293.66],
      [103.83, 155.56, 196.0, 246.94, 261.63],
      [116.54, 155.56, 174.61, 233.08, 261.63],
    ],
    arpScale: [466.16, 523.25, 587.33, 622.25, 783.99, 932.33],
    waveform: 'sine',
    padWaveform: 'sine',
    filterCutoff: 820,
    arpRate: 0.75,
  },
  {
    id: 'velvet-fireside',
    name: 'Velvet Fireside Jazz',
    mood: 'Mellow seventh voicings & warm parlor glow',
    bpm: 72,
    // Gmaj9 -> Em9 -> Am9 -> D13
    chords: [
      [196.0, 246.94, 293.66, 369.99, 440.0],
      [164.81, 196.0, 246.94, 293.66, 369.99],
      [110.0, 164.81, 196.0, 246.94, 261.63],
      [146.83, 185.0, 220.0, 246.94, 329.63],
    ],
    arpScale: [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66],
    waveform: 'triangle',
    padWaveform: 'triangle',
    filterCutoff: 1080,
    arpRate: 0.5,
  },
];

class LuxuryRadioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private timerId: number | null = null;
  private arpTimerId: number | null = null;
  private noiseNode: AudioBufferSourceNode | null = null;
  private noiseGain: GainNode | null = null;

  private isPlaying = false;
  private channel: RadioChannel = LUXURY_RADIO_CHANNELS[0];
  private volume = 0.38;
  private chordStep = 0;
  private arpStep = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = this.channel.filterCutoff;
      this.filter.Q.value = 0.7;

      // Subtle luxury studio echo for spaciousness
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.36;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.24;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.22;

      this.filter.connect(this.masterGain);
      this.filter.connect(this.delayNode);
      this.delayNode.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      this.delayNode.connect(wetGain);
      wetGain.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private startSoftAmbience(ctx: AudioContext) {
    if (!this.masterGain) return;
    this.stopSoftAmbience();

    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Gentle pink/brown warm room hush
      data[i] = (lastOut + 0.015 * white) / 1.015;
      lastOut = data[i];
    }

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 420;
    hp.Q.value = 0.5;

    const gain = ctx.createGain();
    gain.gain.value = 0.018;

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    src.start();

    this.noiseNode = src;
    this.noiseGain = gain;
  }

  private stopSoftAmbience() {
    try {
      this.noiseNode?.stop();
      this.noiseNode?.disconnect();
      this.noiseGain?.disconnect();
    } catch {
      // Ignore already stopped audio nodes
    }
    this.noiseNode = null;
    this.noiseGain = null;
  }

  private triggerChord() {
    if (!this.ctx || !this.filter || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const barDuration = (60 / this.channel.bpm) * 4;
    const notes = this.channel.chords[this.chordStep % this.channel.chords.length];
    this.chordStep += 1;

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.filter) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : this.channel.padWaveform;
      // Subtle stereo-warmth detune
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, now);

      const startOffset = idx * 0.055; // Gentle rolled harp/piano chord
      const peak = idx === 0 ? 0.14 : 0.065;

      env.gain.setValueAtTime(0.0001, now + startOffset);
      env.gain.exponentialRampToValueAtTime(peak, now + startOffset + 0.45);
      env.gain.exponentialRampToValueAtTime(peak * 0.55, now + barDuration * 0.65);
      env.gain.exponentialRampToValueAtTime(0.0001, now + barDuration + 0.35);

      osc.connect(env);
      env.connect(this.filter);
      osc.start(now + startOffset);
      osc.stop(now + barDuration + 0.45);
    });
  }

  private triggerSparkleNote() {
    if (!this.ctx || !this.filter || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    // Leave natural breathing space on ~30% of steps
    if (this.arpStep % 4 === 3) {
      this.arpStep += 1;
      return;
    }
    const scale = this.channel.arpScale;
    const noteIndex = (this.arpStep * 2 + (this.chordStep % 3)) % scale.length;
    const freq = scale[noteIndex];
    this.arpStep += 1;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = this.channel.waveform;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    osc.connect(env);
    env.connect(this.filter);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  private scheduleLoops() {
    this.clearTimers();
    const barMs = (60 / this.channel.bpm) * 4 * 1000;
    const arpMs = (60 / this.channel.bpm) * this.channel.arpRate * 1000 * 2;

    this.triggerChord();
    this.timerId = window.setInterval(() => this.triggerChord(), barMs);
    this.arpTimerId = window.setInterval(() => this.triggerSparkleNote(), arpMs);
  }

  private clearTimers() {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.arpTimerId !== null) {
      window.clearInterval(this.arpTimerId);
      this.arpTimerId = null;
    }
  }

  public async play(channel?: RadioChannel) {
    if (channel) this.channel = channel;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.filter) {
      this.filter.frequency.setTargetAtTime(this.channel.filterCutoff, ctx.currentTime, 0.25);
    }
    this.isPlaying = true;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.35);
    }
    this.startSoftAmbience(ctx);
    this.scheduleLoops();
  }

  public stop() {
    this.isPlaying = false;
    this.clearTimers();
    this.stopSoftAmbience();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.18);
    }
  }

  public setChannel(channel: RadioChannel) {
    this.channel = channel;
    this.chordStep = 0;
    this.arpStep = 0;
    if (this.ctx && this.filter) {
      this.filter.frequency.setTargetAtTime(channel.filterCutoff, this.ctx.currentTime, 0.25);
    }
    if (this.isPlaying) {
      this.scheduleLoops();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, this.volume), this.ctx.currentTime, 0.08);
    }
  }
}

export const luxuryRadioEngine = new LuxuryRadioEngine();
