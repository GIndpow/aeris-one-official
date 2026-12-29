import { useEffect, useRef, useState } from 'react';
import { CRAFT_CHAPTERS } from '../data/productData';

export function DesignCraftSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="design"
      className="bg-[#F4F2EE] text-[#141416] py-20 sm:py-28 lg:py-36 border-t border-black/8"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* 章节眉题 */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 lg:pb-16 border-b border-black/12">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#85653D]">
              01 · Industrial Aesthetics
            </p>
            <h2 className="mt-4 text-[clamp(2rem,4.6vw,3.6rem)] font-medium tracking-[-0.03em] leading-[1.12] text-[#141416]">
              雕塑般的克制，
              <br className="hidden sm:block" />
              为数十年聆听而造。
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-[1.75] text-[#52504B]">
            摒弃冗余线条与廉价塑料堆砌。每一处曲面、每一道倒角与每一克配重，都只为一个目的服务——让头戴式耳机成为可长久佩戴的精密声学器物。
          </p>
        </div>

        {/* Desktop Sticky 滚动叙事画廊 */}
        <div className="mt-12 lg:mt-16 grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* 左侧 Sticky 视觉展示 */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#EAE6DF]">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <img
                    key={chapter.id}
                    src={chapter.image}
                    alt={chapter.imageAlt}
                    loading="lazy"
                    width={1120}
                    height={840}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                      isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03] pointer-events-none'
                    }`}
                  />
                );
              })}

              {/* 右下角精密索引铭牌 */}
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between pointer-events-none">
                <div className="px-4 py-2 rounded-full bg-[#141416]/80 backdrop-blur-md text-[#F4F2EE] font-[family-name:var(--font-mono)] text-[11px] tracking-[0.18em] uppercase">
                  {CRAFT_CHAPTERS[activeIndex].index} / 0{CRAFT_CHAPTERS.length} ·{' '}
                  {CRAFT_CHAPTERS[activeIndex].englishLabel}
                </div>
              </div>
            </div>

            {/* 快捷切换指示器（兼顾点击与移动端） */}
            <div className="mt-5 flex items-center gap-3" role="tablist" aria-label="工艺细节视角">
              {CRAFT_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex-1 py-2.5 text-left border-t-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#85653D] text-[#141416]'
                        : 'border-black/14 text-[#52504B] hover:border-black/40'
                    }`}
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em]">
                      {chapter.index}
                    </span>
                    <span className="ml-2 text-[12px] sm:text-[13px] font-medium">
                      {idx === 0 ? 'CNC 腔体' : idx === 1 ? '阻尼支架' : '298g 轮廓'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 右侧滚动章节文案 */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-0">
            {CRAFT_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={chapter.id}
                  data-index={idx}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIndex(idx)}
                  className={`lg:min-h-[42vh] flex flex-col justify-center py-8 lg:py-12 border-b border-black/12 transition-opacity duration-500 cursor-pointer ${
                    isActive ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                  }`}
                >
                  <div className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#85653D]">
                    <span>{chapter.index}</span>
                    <span className="w-6 h-px bg-[#85653D]/60" aria-hidden="true" />
                    <span>{chapter.englishLabel}</span>
                  </div>

                  <h3 className="mt-4 text-[clamp(1.45rem,2.4vw,2rem)] font-medium tracking-[-0.02em] leading-[1.28] text-[#141416]">
                    {chapter.title}
                  </h3>

                  <p className="mt-4 text-[15px] leading-[1.8] text-[#52504B]">
                    {chapter.body}
                  </p>

                  <div className="mt-6 flex items-baseline gap-3">
                    <span className="font-[family-name:var(--font-display)] text-[32px] font-medium tracking-[-0.03em] tabular-nums text-[#141416]">
                      {chapter.metric}
                    </span>
                    <span className="text-[13px] text-[#52504B]">{chapter.metricLabel}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
