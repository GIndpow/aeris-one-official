import type { AncModeId, AncSceneId } from '../data/productData';

/**
 * 纯 Web Audio API 实时声学降噪对比引擎。
 * 离线合成 3 种典型环境噪与一段温润高解析氛围乐轨，
 * 让用户在切换 ANC 模式时直观“听见”噪声退场与纯净声音回归。
 */
export class AncAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private musicOscs: OscillatorNode[] = [];
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private droneGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    // 粉红噪声近似，听感更接近真实空气与机舱环境
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  public async start(mode: AncModeId, scene: AncSceneId): Promise<void> {
    if (this.isPlaying) {
      this.update(mode, scene);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = this.ctx ?? new AudioCtx();
    this.ctx = ctx;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // 环境宽频噪声节点
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.createNoiseBuffer(ctx);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.Q.setValueAtTime(0.7, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.25, ctx.currentTime);

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();

    this.noiseSource = noiseSource;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;

    // 低频引擎/轨道嗡鸣节点
    const droneOsc = ctx.createOscillator();
    const droneOsc2 = ctx.createOscillator();
    droneOsc.type = 'triangle';
    droneOsc2.type = 'sine';
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(220, ctx.currentTime);
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.16, ctx.currentTime);

    droneOsc.connect(droneFilter);
    droneOsc2.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(masterGain);
    droneOsc.start();
    droneOsc2.start();

    this.droneOsc = droneOsc;
    this.droneOsc2 = droneOsc2;
    this.droneGain = droneGain;

    // 纯净音乐底轨（温暖大七和弦慢速声垫）
    const musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.18, ctx.currentTime);
    const musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.setValueAtTime(1400, ctx.currentTime);
    musicFilter.connect(musicGain);
    musicGain.connect(masterGain);

    const chord = [196.0, 246.94, 293.66, 369.99]; // Gmaj7 温暖纯净和声
    this.musicOscs = chord.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      const individualGain = ctx.createGain();
      individualGain.gain.setValueAtTime(idx === 0 ? 0.08 : 0.04, ctx.currentTime);
      osc.connect(individualGain);
      individualGain.connect(musicFilter);
      osc.start();
      return osc;
    });
    this.musicGain = musicGain;

    this.isPlaying = true;
    this.update(mode, scene);
    masterGain.gain.exponentialRampToValueAtTime(0.65, ctx.currentTime + 0.35);
  }

  public update(mode: AncModeId, scene: AncSceneId): void {
    if (!this.isPlaying || !this.ctx || !this.noiseFilter || !this.noiseGain || !this.droneGain || !this.musicGain || !this.droneOsc || !this.droneOsc2) {
      return;
    }

    const now = this.ctx.currentTime;
    const sceneParams = {
      cabin: { centerFreq: 280, q: 0.65, drone1: 82, drone2: 123, noiseLevel: 0.52, droneLevel: 0.2 },
      metro: { centerFreq: 420, q: 0.9, drone1: 68, drone2: 136, noiseLevel: 0.62, droneLevel: 0.24 },
      cafe: { centerFreq: 1150, q: 0.55, drone1: 110, drone2: 165, noiseLevel: 0.42, droneLevel: 0.06 },
    }[scene];

    this.noiseFilter.frequency.exponentialRampToValueAtTime(sceneParams.centerFreq, now + 0.28);
    this.noiseFilter.Q.linearRampToValueAtTime(sceneParams.q, now + 0.28);
    this.droneOsc.frequency.exponentialRampToValueAtTime(sceneParams.drone1, now + 0.28);
    this.droneOsc2.frequency.exponentialRampToValueAtTime(sceneParams.drone2, now + 0.28);

    const modeMultipliers = {
      off: { noise: 1.0, drone: 1.0, music: 0.5 },
      transparency: { noise: 0.55, drone: 0.28, music: 0.85 },
      anc: { noise: 0.045, drone: 0.015, music: 1.15 },
    }[mode];

    this.noiseGain.gain.exponentialRampToValueAtTime(
      Math.max(0.002, sceneParams.noiseLevel * modeMultipliers.noise),
      now + 0.35
    );
    this.droneGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, sceneParams.droneLevel * modeMultipliers.drone),
      now + 0.35
    );
    this.musicGain.gain.exponentialRampToValueAtTime(
      Math.max(0.02, 0.38 * modeMultipliers.music),
      now + 0.35
    );
  }

  public stop(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    try {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    } catch {
      // 安全忽略边界状态
    }

    const noiseSrc = this.noiseSource;
    const d1 = this.droneOsc;
    const d2 = this.droneOsc2;
    const mOscs = this.musicOscs;

    setTimeout(() => {
      try {
        noiseSrc?.stop();
        d1?.stop();
        d2?.stop();
        mOscs.forEach((o) => o.stop());
      } catch {
        // 已停止节点安全忽略
      }
    }, 260);

    this.noiseSource = null;
    this.droneOsc = null;
    this.droneOsc2 = null;
    this.musicOscs = [];
    this.isPlaying = false;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}
