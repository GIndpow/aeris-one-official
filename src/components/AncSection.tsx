import { useEffect, useMemo, useRef, useState } from 'react';
import { SpeakerHigh, SpeakerSlash, Waveform } from '@phosphor-icons/react';
import {
  ANC_MODES,
  ANC_SCENES,
  type AncModeId,
  type AncSceneId,
} from '../data/productData';
import { AncAudioEngine } from '../utils/ancAudioEngine';

export function AncSection() {
  const [modeId, setModeId] = useState<AncModeId>('anc');
  const [sceneId, setSceneId] = useState<AncSceneId>('cabin');
  const [audioEnabled, setAudioEnabled] = useState(false);

  const engineRef = useRef<AncAudioEngine | null>(null);

  const mode = useMemo(
    () => ANC_MODES.find((m) => m.id === modeId) ?? ANC_MODES[2],
    [modeId]
  );
  const scene = useMemo(
    () => ANC_SCENES.find((s) => s.id === sceneId) ?? ANC_SCENES[0],
    [sceneId]
  );

  const perceivedDb = Math.max(24, scene.ambientDb - mode.attenuationDb);

  useEffect(() => {
    if (audioEnabled && engineRef.current) {
      engineRef.current.update(modeId, sceneId);
    }
  }, [audioEnabled, modeId, sceneId]);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  const toggleAudio = async () => {
    if (!engineRef.current) {
      engineRef.current = new AncAudioEngine();
    }
    if (audioEnabled) {
      engineRef.current.stop();
      setAudioEnabled(false);
    } else {
      await engineRef.current.start(modeId, sceneId);
      setAudioEnabled(true);
    }
  };

  // 生成动态波形柱高度（纯视觉反馈）
  const bars = useMemo(() => Array.from({ length: 32 }, (_, i) => i), []);

  return (
    <section
      id="anc"
      className="relative min-h-[820px] flex items-center bg-[#09090B] text-[#F4F2EE] overflow-hidden border-t border-white/8"
    >
      {/* 沉浸式暮色建筑场景底图 */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="./images/anc-scene-commute.png"
          alt="AERIS ONE 沉浸式暮色都市主动降噪体验场景"
          loading="lazy"
          width={1440}
          height={810}
          style={{
            filter: `blur(${mode.blurPx}px) brightness(${modeId === 'anc' ? 0.88 : 0.72})`,
            transform: modeId === 'anc' ? 'scale(1.03)' : 'scale(1)',
          }}
          className="w-full h-full object-cover object-[72%_50%] transition-all duration-700 ease-out"
        />

        {/* 随降噪模式退场的“环境噪声视觉纱幕” */}
        <div
          aria-hidden="true"
          style={{ opacity: mode.grainOpacity }}
          className="anc-noise-veil absolute inset-0 transition-opacity duration-700"
        />

        {/* 左侧高级排版遮罩 — 全宽渐变避免纵向截断接缝 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/78 via-46% to-[#09090B]/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0B0B0C]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0B0C] to-transparent"
        />
      </div>

      {/* 内容层 */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-20 sm:py-28">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#E8D4B7]">
            03 · Active Noise Cancellation
          </p>
          <h2 className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-medium tracking-[-0.03em] leading-[1.12] text-[#F4F2EE]">
            一键轻触，
            <br />
            将喧嚣隔绝于耳廓之外。
          </h2>
          <p className="mt-4 text-[15px] leading-[1.75] text-[#B8B4AC]">
            切换下方降噪模式与典型生活场景，观察实时抵消声波与分贝变化；亦可开启实时听觉模拟，戴上耳机感受纯粹归来的瞬间。
          </p>

          {/* 场景选择 */}
          <div className="mt-8">
            <span className="block font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase text-[#A6A29A] mb-3">
              Environment Scene · 模拟环境
            </span>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="选择模拟噪音环境">
              {ANC_SCENES.map((item) => {
                const isActive = item.id === sceneId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSceneId(item.id)}
                    className={`px-4 py-2 rounded-full text-[13px] border transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#C8AA82] bg-[#C8AA82]/16 text-[#E8D4B7]'
                        : 'border-white/15 bg-black/30 text-[#B8B4AC] hover:border-white/35 hover:text-[#F4F2EE]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 模式对比切换 */}
          <div className="mt-6">
            <span className="block font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase text-[#A6A29A] mb-3">
              Noise Control Mode · 降噪模式
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 rounded-2xl bg-[#141416]/85 border border-white/12 backdrop-blur-md">
              {ANC_MODES.map((item) => {
                const isActive = item.id === modeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setModeId(item.id)}
                    className={`py-3 px-4 rounded-xl text-left transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#F4F2EE] text-[#0B0B0C]'
                        : 'bg-transparent text-[#B8B4AC] hover:text-[#F4F2EE] hover:bg-white/6'
                    }`}
                  >
                    <span className="block font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] opacity-70">
                      {item.englishLabel}
                    </span>
                    <span className="block mt-1 text-[14px] font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 实时数据与声波抵消面板 */}
          <div className="mt-6 rounded-2xl bg-[#121215]/88 border border-white/12 backdrop-blur-md p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="font-[family-name:var(--font-display)] text-[44px] font-light tracking-[-0.04em] tabular-nums leading-none text-[#F4F2EE]">
                    {perceivedDb}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[12px] text-[#E8D4B7]">
                    dB 入耳感知噪声
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#A6A29A] tabular-nums">
                  {scene.label}环境基准 {scene.ambientDb} dB · 主动抑制{' '}
                  <strong className="text-[#F4F2EE]">-{mode.attenuationDb} dB</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={audioEnabled}
                className={`inline-flex items-center justify-center gap-2.5 h-11 px-5 rounded-full text-[13px] font-medium transition-colors shrink-0 cursor-pointer ${
                  audioEnabled
                    ? 'bg-[#C8AA82] text-[#0B0B0C]'
                    : 'border border-white/25 text-[#F4F2EE] hover:border-[#C8AA82] hover:text-[#E8D4B7]'
                }`}
              >
                {audioEnabled ? (
                  <>
                    <SpeakerHigh size={17} weight="light" aria-hidden="true" />
                    <span>正在播放模拟音频</span>
                  </>
                ) : (
                  <>
                    <SpeakerSlash size={17} weight="light" aria-hidden="true" />
                    <span>开启听觉对比</span>
                  </>
                )}
              </button>
            </div>

            {/* 抵消声波可视化条 */}
            <div
              className="mt-6 h-12 flex items-center gap-[3px]"
              aria-label={`当前声波干扰强度 ${Math.round(mode.waveIntensity * 100)}%`}
            >
              <Waveform
                size={18}
                weight="light"
                className="text-[#C8AA82] mr-2 shrink-0"
                aria-hidden="true"
              />
              {bars.map((i) => {
                const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.65 + (sceneId === 'metro' ? 1.2 : 0)));
                const pct = Math.max(8, Math.round(base * mode.waveIntensity * 100));
                return (
                  <span
                    key={i}
                    style={{
                      height: `${pct}%`,
                      backgroundColor:
                        modeId === 'anc' ? 'rgba(200, 170, 130, 0.75)' : 'rgba(244, 242, 238, 0.55)',
                    }}
                    className="flex-1 rounded-full transition-all duration-500 ease-out"
                  />
                );
              })}
            </div>

            <p className="mt-4 text-[13px] leading-[1.7] text-[#B8B4AC]">
              {mode.summary}（{scene.freqLabel}）
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
