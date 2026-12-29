import { ArrowRight } from '@phosphor-icons/react';
import { FINISH_OPTIONS, type FinishId } from '../data/productData';

interface FinishSelectorSectionProps {
  selectedFinish: FinishId;
  onSelectFinish: (finish: FinishId) => void;
}

export function FinishSelectorSection({
  selectedFinish,
  onSelectFinish,
}: FinishSelectorSectionProps) {
  const active =
    FINISH_OPTIONS.find((f) => f.id === selectedFinish) ?? FINISH_OPTIONS[0];
  const isLight = active.isLight;

  return (
    <section
      id="finishes"
      style={{
        backgroundColor: active.envBg,
        color: isLight ? '#141416' : '#F4F2EE',
      }}
      className="relative py-20 sm:py-28 lg:py-36 transition-colors duration-700 ease-out overflow-hidden"
    >
      {/* 环境色温漫反射光晕 */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle at 62% 48%, ${active.envGlow}, transparent 60%)`,
        }}
        className="absolute inset-0 pointer-events-none transition-all duration-700"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* 左侧文案与配色控制器 */}
          <div className="lg:col-span-5">
            <p
              className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase"
              style={{ color: isLight ? '#85653D' : '#E8D4B7' }}
            >
              05 · Finishes & Materials
            </p>

            <h2 className="mt-4 text-[clamp(2rem,4.4vw,3.4rem)] font-medium tracking-[-0.03em] leading-[1.12]">
              三种质感，
              <br />
              同一种建筑级克制。
            </h2>

            {/* 实时切换色块 */}
            <div className="mt-9 flex flex-wrap gap-3" role="radiogroup" aria-label="选择产品配色">
              {FINISH_OPTIONS.map((option) => {
                const isSelected = option.id === selectedFinish;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectFinish(option.id)}
                    className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-full border transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? isLight
                          ? 'border-[#141416] bg-[#141416] text-[#F4F2EE]'
                          : 'border-[#E8D4B7] bg-white/12 text-[#F4F2EE]'
                        : isLight
                          ? 'border-black/18 text-[#141416]/80 hover:border-black/45'
                          : 'border-white/18 text-[#F4F2EE]/76 hover:border-white/45'
                    }`}
                  >
                    <span
                      style={{
                        backgroundColor: option.swatchHex,
                        boxShadow: `inset 0 0 0 1px ${option.swatchRingHex}`,
                      }}
                      className="w-4 h-4 rounded-full shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[13px] font-medium">{option.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 当前配色详情 */}
            <div
              className="mt-9 pt-8 border-t"
              style={{
                borderColor: isLight ? 'rgba(20,20,22,0.14)' : 'rgba(255,255,255,0.14)',
              }}
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-[26px] font-medium tracking-[-0.02em]">{active.name}</h3>
                <span
                  className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase"
                  style={{ color: isLight ? '#52504B' : '#A6A29A' }}
                >
                  {active.englishName}
                </span>
              </div>

              <p
                className="mt-3 text-[16px] font-medium"
                style={{ color: isLight ? '#141416' : '#E8D4B7' }}
              >
                {active.tagline}
              </p>

              <p
                className="mt-4 text-[15px] leading-[1.8]"
                style={{ color: isLight ? '#52504B' : '#B8B4AC' }}
              >
                {active.description}
              </p>

              <p
                className="mt-5 font-[family-name:var(--font-mono)] text-[12px]"
                style={{ color: isLight ? '#52504B' : '#A6A29A' }}
              >
                {active.materialNote}
              </p>

              <a
                href="#purchase"
                className={`mt-8 inline-flex items-center gap-2.5 h-11 px-6 rounded-full text-[13px] font-medium transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#141416] text-[#F4F2EE] hover:bg-[#333338]'
                    : 'bg-[#F4F2EE] text-[#0B0B0C] hover:bg-[#E8D4B7]'
                }`}
              >
                <span>选择{active.name}前往定制</span>
                <ArrowRight size={15} weight="light" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* 右侧产品定妆照平滑交叉淡入 */}
          <div className="lg:col-span-7">
            <div
              className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border transition-colors duration-700"
              style={{
                borderColor: isLight ? 'rgba(20,20,22,0.12)' : 'rgba(255,255,255,0.12)',
                backgroundColor: isLight ? '#DCE0E6' : '#111113',
              }}
            >
              {FINISH_OPTIONS.map((option) => {
                const isSelected = option.id === selectedFinish;
                return (
                  <img
                    key={option.id}
                    src={option.image}
                    alt={option.imageAlt}
                    loading="lazy"
                    width={1120}
                    height={840}
                    className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                      isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03] pointer-events-none'
                    }`}
                  />
                );
              })}

              <div
                className="absolute bottom-5 right-5 px-3.5 py-1.5 rounded-full font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase"
                style={{
                  backgroundColor: isLight ? 'rgba(20,20,22,0.78)' : 'rgba(11,11,12,0.78)',
                  color: '#F4F2EE',
                }}
              >
                SKU · {active.sku}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
