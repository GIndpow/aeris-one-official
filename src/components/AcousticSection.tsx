import { useEffect, useRef, useState } from 'react';
import { Compass, Pause, Play } from '@phosphor-icons/react';
import { ACOUSTIC_HOTSPOTS, EQ_PROFILES, type EqProfileId } from '../data/productData';

export function AcousticSection() {
  const [activeHotspotId, setActiveHotspotId] = useState<string>('driver');
  const [eqId, setEqId] = useState<EqProfileId>('pure');
  const [isPlayingWave, setIsPlayingWave] = useState(true);
  const [headAngle, setHeadAngle] = useState(0); // -60° .. +60°
  const [isDraggingDial, setIsDraggingDial] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);
  const eqProfile = EQ_PROFILES.find((p) => p.id === eqId) ?? EQ_PROFILES[0];
  const activeHotspot =
    ACOUSTIC_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? ACOUSTIC_HOTSPOTS[3];

  // 高帧率声学频响动态 Canvas（遵守 prefers-reduced-motion 与暂停按钮）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let phase = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      // 参考水平网格细线
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const y = (height / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 频响曲线插值（含 3 层微相移声波）
      const layers = [
        { alpha: 0.24, width: 1, amp: 14, freq: 1.6, speed: 0.65, color: '200, 170, 130' },
        { alpha: 0.45, width: 1.25, amp: 10, freq: 2.3, speed: 1.0, color: '244, 242, 238' },
        { alpha: 0.95, width: 2, amp: 18, freq: 1.15, speed: 0.48, color: '232, 212, 183' },
      ];

      layers.forEach((layer) => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${layer.color}, ${layer.alpha})`;
        ctx.lineWidth = layer.width;
        const pts = 110;
        for (let i = 0; i <= pts; i++) {
          const t = i / pts;
          const x = t * width;
          // 在 8 个 EQ 锚点之间线性插值
          const pos = t * (eqProfile.offsets.length - 1);
          const idx0 = Math.floor(pos);
          const idx1 = Math.min(eqProfile.offsets.length - 1, idx0 + 1);
          const frac = pos - idx0;
          const eqBoost = eqProfile.offsets[idx0] * (1 - frac) + eqProfile.offsets[idx1] * frac;

          const envelope = Math.sin(t * Math.PI);
          const dynamicWave =
            Math.sin(t * Math.PI * 2 * layer.freq + phase * layer.speed) *
            layer.amp *
            (0.35 + 0.65 * envelope) *
            (prefersReduced || !isPlayingWave ? 0.35 : 1);

          const y = height * 0.56 - eqBoost * (height * 0.36) + dynamicWave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      if (isPlayingWave && !prefersReduced) {
        phase += 0.032;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [eqProfile, isPlayingWave]);

  const updateAngleFromPointer = (clientX: number) => {
    const el = dialRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const norm = (clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const clamped = Math.max(-1, Math.min(1, norm));
    setHeadAngle(Math.round(clamped * 60));
  };

  const panDirectionLabel =
    headAngle < -10
      ? '声场向左前方聚焦'
      : headAngle > 10
        ? '声场向右前方聚焦'
        : '声场正中锁定';

  return (
    <section
      id="acoustics"
      className="bg-[#0B0B0C] text-[#F4F2EE] py-20 sm:py-28 lg:py-36 relative overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* 标题 */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/10">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#E8D4B7]">
              02 · Acoustic Architecture
            </p>
            <h2 className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-medium tracking-[-0.03em] leading-[1.12] text-[#F4F2EE]">
              40mm 定制镀铍振膜，
              <br className="hidden sm:block" />
              还原母带级空气感。
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-[1.75] text-[#A6A29A]">
            五层声学结构精密同轴排布。点击或切换下方编号探针，逐层探索从航空铝腔体到慢回弹耳罩的声学秩序。
          </p>
        </div>

        {/* 交互式爆炸拆解图 + 工程卡片 */}
        <div className="mt-12 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-8 relative">
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0E0E10] border border-white/10">
              <img
                src="./images/acoustic-exploded.png"
                alt="AERIS ONE 右侧耳罩五层内部声学结构爆炸拆解图"
                loading="lazy"
                width={1440}
                height={810}
                className="w-full h-full object-cover"
              />

              {/* 5 个精准交互热点探针 */}
              {ACOUSTIC_HOTSPOTS.map((spot) => {
                const isActive = spot.id === activeHotspot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-label={`查看 ${spot.index} ${spot.name}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveHotspotId(spot.id)}
                    onMouseEnter={() => setActiveHotspotId(spot.id)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-[family-name:var(--font-mono)] text-[11px] font-medium transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#C8AA82] text-[#0B0B0C] scale-110 ring-4 ring-[#C8AA82]/25'
                        : 'bg-[#141416]/85 text-[#F4F2EE] border border-white/30 hover:border-[#C8AA82] hover:text-[#E8D4B7]'
                    }`}
                  >
                    {spot.index}
                  </button>
                );
              })}
            </div>

            {/* 底部编号快速切换条 */}
            <div className="mt-4 flex flex-wrap gap-2">
              {ACOUSTIC_HOTSPOTS.map((spot) => {
                const isActive = spot.id === activeHotspot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    className={`px-3.5 py-2 rounded-full text-[12px] tracking-[0.04em] border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#C8AA82]/16 border-[#C8AA82] text-[#E8D4B7]'
                        : 'bg-transparent border-white/12 text-[#A6A29A] hover:border-white/30 hover:text-[#F4F2EE]'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-mono)] mr-1.5">{spot.index}</span>
                    {spot.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右侧当前组件工程详情 */}
          <div className="lg:col-span-4 rounded-2xl bg-[#141416] border border-white/10 p-7 sm:p-8 flex flex-col justify-between min-h-[300px]">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.22em] uppercase text-[#C8AA82]">
                Layer {activeHotspot.index} · {activeHotspot.englishName}
              </p>
              <h3 className="mt-4 text-[24px] font-medium tracking-[-0.02em] text-[#F4F2EE]">
                {activeHotspot.name}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.8] text-[#B8B4AC]">
                {activeHotspot.summary}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10 flex items-baseline justify-between gap-4">
              <span className="text-[12px] tracking-[0.06em] text-[#A6A29A]">
                {activeHotspot.specLabel}
              </span>
              <span className="font-[family-name:var(--font-mono)] text-[22px] font-medium tabular-nums text-[#E8D4B7]">
                {activeHotspot.spec}
              </span>
            </div>
          </div>
        </div>

        {/* 声学可视化实验室 + 360° 空间音频动态头部追踪 */}
        <div className="mt-16 grid lg:grid-cols-12 gap-6 lg:gap-8">
          {/* 实时动态频响 Canvas */}
          <div className="lg:col-span-7 rounded-2xl bg-[#111114] border border-white/10 p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#C8AA82]">
                  Frequency Response Curve
                </p>
                <h3 className="mt-2 text-[20px] font-medium text-[#F4F2EE]">
                  实时声学调音曲线 · {eqProfile.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setIsPlayingWave((prev) => !prev)}
                aria-label={isPlayingWave ? '暂停声波动态演示' : '播放声波动态演示'}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-full border border-white/15 text-[12px] text-[#F4F2EE]/85 hover:border-[#C8AA82] hover:text-[#E8D4B7] transition-colors cursor-pointer"
              >
                {isPlayingWave ? (
                  <>
                    <Pause size={14} weight="light" aria-hidden="true" />
                    <span>暂停波动</span>
                  </>
                ) : (
                  <>
                    <Play size={14} weight="light" aria-hidden="true" />
                    <span>继续波动</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="声学调音预设">
              {EQ_PROFILES.map((profile) => {
                const isSelected = profile.id === eqId;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setEqId(profile.id)}
                    className={`px-4 py-2 rounded-full text-[13px] transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F4F2EE] text-[#0B0B0C] font-medium'
                        : 'bg-white/6 text-[#B8B4AC] hover:bg-white/12 hover:text-[#F4F2EE]'
                    }`}
                  >
                    {profile.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 relative h-44 sm:h-52 w-full">
              <canvas
                ref={canvasRef}
                aria-label={`AERIS ONE ${eqProfile.name} 动态频响曲线`}
                className="w-full h-full block"
              />
              <div className="absolute bottom-0 inset-x-0 flex justify-between font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#A6A29A] pointer-events-none">
                <span>20 Hz</span>
                <span>120 Hz</span>
                <span>500 Hz</span>
                <span>2 kHz</span>
                <span>8 kHz</span>
                <span>40 kHz</span>
              </div>
            </div>

            <p className="mt-5 text-[14px] leading-[1.7] text-[#A6A29A]">{eqProfile.description}</p>
          </div>

          {/* 360° 空间音频与动态头部追踪圆盘 */}
          <div className="lg:col-span-5 rounded-2xl bg-[#111114] border border-white/10 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#C8AA82]">
                Spatial Audio · 6-Axis IMU
              </p>
              <h3 className="mt-2 text-[20px] font-medium text-[#F4F2EE]">
                动态头部追踪声场
              </h3>
              <p className="mt-2 text-[14px] leading-[1.65] text-[#A6A29A]">
                左右拖动圆盘或使用滑杆模拟头部转动，体验声源始终锚定前方的 360° 空间沉浸感。
              </p>
            </div>

            {/* 空间方位互动圆盘 */}
            <div
              ref={dialRef}
              onPointerDown={(e) => {
                setIsDraggingDial(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateAngleFromPointer(e.clientX);
              }}
              onPointerMove={(e) => {
                if (isDraggingDial) updateAngleFromPointer(e.clientX);
              }}
              onPointerUp={() => setIsDraggingDial(false)}
              onPointerCancel={() => setIsDraggingDial(false)}
              className="mt-6 mx-auto relative w-52 h-52 sm:w-56 sm:h-56 rounded-full border border-white/14 bg-[#0B0B0C] flex items-center justify-center select-none touch-none cursor-ew-resize"
            >
              {/* 同心空间等高环 */}
              <div className="absolute inset-5 rounded-full border border-white/10" aria-hidden="true" />
              <div className="absolute inset-11 rounded-full border border-dashed border-[#C8AA82]/35" aria-hidden="true" />

              {/* 锁定声源点（始终正前方） */}
              <div
                aria-hidden="true"
                className="absolute top-3 left-1/2 -translate-x-1/2 flex flex-col items-center"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8AA82]" />
                <span className="mt-1 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.16em] text-[#E8D4B7]">
                  STAGE
                </span>
              </div>

              {/* 跟随头部转动的听众指示器 */}
              <div
                style={{ transform: `rotate(${headAngle}deg)` }}
                className="relative w-16 h-16 rounded-full border border-[#F4F2EE]/40 bg-[#1A1A1E] flex flex-col items-center justify-center transition-transform duration-100 ease-out"
              >
                <Compass size={22} weight="light" className="text-[#E8D4B7]" aria-hidden="true" />
                <span className="font-[family-name:var(--font-mono)] text-[10px] tabular-nums text-[#F4F2EE]">
                  {headAngle > 0 ? `+${headAngle}°` : `${headAngle}°`}
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-[#A6A29A]">{panDirectionLabel}</span>
                <button
                  type="button"
                  onClick={() => setHeadAngle(0)}
                  className="text-[12px] text-[#E8D4B7] hover:underline cursor-pointer"
                >
                  居中复位
                </button>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                value={headAngle}
                onChange={(e) => setHeadAngle(Number(e.target.value))}
                aria-label="模拟头部转动角度"
                className="w-full accent-[#C8AA82] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
