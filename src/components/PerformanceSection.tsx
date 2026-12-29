import { useEffect, useRef, useState } from 'react';
import { BATTERY_SCENARIOS, PERFORMANCE_METRICS } from '../data/productData';

export function PerformanceSection() {
  const [scenarioId, setScenarioId] = useState(BATTERY_SCENARIOS[0].id);
  const [inView, setInView] = useState(false);
  const [displayHours, setDisplayHours] = useState(60);
  const sectionRef = useRef<HTMLElement>(null);

  const activeScenario =
    BATTERY_SCENARIOS.find((s) => s.id === scenarioId) ?? BATTERY_SCENARIOS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 平滑计数动画（尊重减弱动态效果）
  useEffect(() => {
    const target = activeScenario.hours;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!inView || prefersReduced) {
      setDisplayHours(target);
      return;
    }

    const startVal = displayHours;
    const startTime = performance.now();
    const duration = 520;
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayHours(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScenario.hours, inView]);

  const progressPct = (activeScenario.hours / activeScenario.maxHours) * 100;

  return (
    <section
      id="performance"
      ref={sectionRef}
      className="bg-[#0B0B0C] text-[#F4F2EE] py-20 sm:py-28 lg:py-36 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-white/10">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#E8D4B7]">
              04 · Endurance & Performance
            </p>
            <h2 className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-medium tracking-[-0.03em] leading-[1.12] text-[#F4F2EE]">
              持久的能量，
              <br className="hidden sm:block" />
              配得上长途聆听的自由。
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="续航测试模式">
            {BATTERY_SCENARIOS.map((item) => {
              const isSelected = item.id === scenarioId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setScenarioId(item.id)}
                  className={`px-4 py-2 rounded-full text-[13px] border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#F4F2EE] text-[#0B0B0C] border-[#F4F2EE] font-medium'
                      : 'border-white/15 text-[#A6A29A] hover:border-white/40 hover:text-[#F4F2EE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 建筑感巨型续航数字与刻度时间轴 */}
        <div className="py-12 lg:py-16 grid lg:grid-cols-12 gap-10 items-end border-b border-white/10">
          <div className="lg:col-span-5 flex items-baseline gap-4">
            <span className="font-[family-name:var(--font-display)] text-[clamp(5.5rem,13vw,10.5rem)] font-light tracking-[-0.05em] leading-[0.86] tabular-nums text-[#F4F2EE]">
              {displayHours}
            </span>
            <div>
              <span className="block text-[20px] sm:text-[24px] font-medium text-[#E8D4B7]">
                小时
              </span>
              <span className="block font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] uppercase text-[#A6A29A]">
                Continuous Playback
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 pb-2">
            <p className="text-[16px] leading-[1.7] text-[#B8B4AC]">{activeScenario.note}</p>

            {/* 精密时间轴进度条 */}
            <div className="mt-7">
              <div className="relative h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  style={{ width: `${inView ? progressPct : 0}%` }}
                  className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#8F724D] to-[#E8D4B7] transition-all duration-700 ease-out"
                />
              </div>

              <div className="mt-3 flex justify-between font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#A6A29A]">
                <span>0h</span>
                <span>15h</span>
                <span>30h</span>
                <span>45h · ANC</span>
                <span>60h · MAX</span>
              </div>
            </div>
          </div>
        </div>

        {/* 精密 1px 非对称指标网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-b border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
          {PERFORMANCE_METRICS.map((metric) => (
            <div key={metric.id} className="py-10 sm:px-6 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-baseline gap-2">
                <span className="font-[family-name:var(--font-display)] text-[38px] font-light tracking-[-0.03em] tabular-nums text-[#F4F2EE]">
                  {metric.value}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.14em] uppercase text-[#C8AA82]">
                  {metric.unit}
                </span>
              </div>
              <h3 className="mt-3 text-[16px] font-medium text-[#F4F2EE]">{metric.title}</h3>
              <p className="mt-2.5 text-[14px] leading-[1.7] text-[#A6A29A]">{metric.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
