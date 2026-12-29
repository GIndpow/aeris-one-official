import { Check, Package, ShieldCheck, ShoppingBag, Truck } from '@phosphor-icons/react';
import {
  CARE_PLUS_PRICE,
  FINISH_OPTIONS,
  IN_THE_BOX,
  PRODUCT_PRICE,
  type FinishId,
} from '../data/productData';

interface PurchaseSectionProps {
  selectedFinish: FinishId;
  onSelectFinish: (finish: FinishId) => void;
  carePlus: boolean;
  onToggleCarePlus: () => void;
  engraving: string;
  onChangeEngraving: (value: string) => void;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export function PurchaseSection({
  selectedFinish,
  onSelectFinish,
  carePlus,
  onToggleCarePlus,
  engraving,
  onChangeEngraving,
  onAddToCart,
  onBuyNow,
}: PurchaseSectionProps) {
  const active =
    FINISH_OPTIONS.find((f) => f.id === selectedFinish) ?? FINISH_OPTIONS[0];
  const totalPrice = PRODUCT_PRICE + (carePlus ? CARE_PLUS_PRICE : 0);
  const monthlyPrice = Math.round((totalPrice / 12) * 100) / 100;

  return (
    <section
      id="purchase"
      className="bg-[#0B0B0C] text-[#F4F2EE] py-20 sm:py-28 lg:py-36 border-t border-white/10"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* 左侧：实时预览 + 激光镌刻效果 + 包装清单 */}
          <div className="lg:col-span-6 lg:sticky lg:top-28 space-y-6">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/12 bg-[#111114]">
              <img
                src={active.image}
                alt={active.imageAlt}
                loading="lazy"
                width={1120}
                height={840}
                className="w-full h-full object-cover transition-opacity duration-500"
              />

              {/* 模拟专属激光镌刻铭牌预览 */}
              {engraving.trim().length > 0 && (
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-[#0B0B0C]/78 backdrop-blur-md border border-white/14">
                  <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase text-[#A6A29A]">
                    激光镌刻预览
                  </span>
                  <span
                    style={{ color: active.engravingColor }}
                    className="font-[family-name:var(--font-display)] text-[14px] tracking-[0.22em] uppercase truncate"
                  >
                    {engraving.trim()}
                  </span>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#121215] border border-white/10 p-6">
              <div className="flex items-center gap-2.5 text-[#E8D4B7]">
                <Package size={18} weight="light" aria-hidden="true" />
                <h3 className="text-[14px] font-medium tracking-[0.04em]">包装清单</h3>
              </div>
              <ul className="mt-4 space-y-2.5">
                {IN_THE_BOX.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[13px] text-[#B8B4AC]">
                    <Check
                      size={14}
                      weight="light"
                      className="text-[#C8AA82] mt-1 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 右侧：定制选购表单 */}
          <div className="lg:col-span-6">
            <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#E8D4B7]">
              07 · Configure Your AERIS ONE
            </p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.1rem)] font-medium tracking-[-0.03em] leading-[1.12]">
              定制你的 AERIS ONE
            </h2>

            <div className="mt-5 flex flex-wrap items-baseline gap-4 pb-7 border-b border-white/12">
              <span className="font-[family-name:var(--font-display)] text-[38px] font-light tracking-[-0.03em] tabular-nums text-[#F4F2EE]">
                ¥{totalPrice.toLocaleString('zh-CN')}
              </span>
              <span className="text-[13px] text-[#A6A29A] tabular-nums">
                或 12 期免息，约 ¥{monthlyPrice.toFixed(2)} / 月
              </span>
            </div>

            {/* 1. 选择外观配色 */}
            <div className="py-7 border-b border-white/10">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-[#F4F2EE]">1. 选择外观配色</span>
                <span className="text-[13px] text-[#E8D4B7]">{active.name}</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3" role="radiogroup" aria-label="定制配色选择">
                {FINISH_OPTIONS.map((option) => {
                  const isSelected = option.id === selectedFinish;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onSelectFinish(option.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#C8AA82] bg-[#C8AA82]/10'
                          : 'border-white/12 bg-[#141416] hover:border-white/30'
                      }`}
                    >
                      <span
                        style={{
                          backgroundColor: option.swatchHex,
                          boxShadow: `inset 0 0 0 1px ${option.swatchRingHex}`,
                        }}
                        className="block w-6 h-6 rounded-full"
                        aria-hidden="true"
                      />
                      <span className="block mt-3 text-[13px] font-medium text-[#F4F2EE]">
                        {option.name}
                      </span>
                      <span className="block mt-0.5 font-[family-name:var(--font-mono)] text-[10px] leading-tight text-[#A6A29A]">
                        {option.englishName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. 个性激光镌刻 */}
            <div className="py-7 border-b border-white/10">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="engraving-input" className="text-[14px] font-medium text-[#F4F2EE]">
                  2. 免费个性激光镌刻（选填）
                </label>
                <span className="font-[family-name:var(--font-mono)] text-[11px] tabular-nums text-[#A6A29A]">
                  {engraving.length} / 16
                </span>
              </div>
              <input
                id="engraving-input"
                type="text"
                maxLength={16}
                value={engraving}
                onChange={(e) => onChangeEngraving(e.target.value)}
                placeholder="输入姓名缩写、年份或一句短语"
                className="mt-3 w-full h-12 px-4 rounded-xl bg-[#141416] border border-white/14 text-[14px] text-[#F4F2EE] placeholder:text-[#78746C] focus:border-[#C8AA82] focus:outline-none transition-colors"
              />
              <p className="mt-2 text-[12px] text-[#A6A29A]">
                将精细激光微刻于右侧铝合金耳罩下沿内侧，不额外增加发货周期。
              </p>
            </div>

            {/* 3. 保障计划 */}
            <div className="py-7 border-b border-white/10">
              <span className="block text-[14px] font-medium text-[#F4F2EE]">3. 声学保障计划</span>
              <button
                type="button"
                aria-pressed={carePlus}
                onClick={onToggleCarePlus}
                className={`mt-4 w-full p-4 rounded-xl border text-left flex items-start justify-between gap-4 transition-all cursor-pointer ${
                  carePlus
                    ? 'border-[#C8AA82] bg-[#C8AA82]/10'
                    : 'border-white/12 bg-[#141416] hover:border-white/30'
                }`}
              >
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={20}
                    weight="light"
                    className={`mt-0.5 shrink-0 ${carePlus ? 'text-[#E8D4B7]' : 'text-[#A6A29A]'}`}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="block text-[14px] font-medium text-[#F4F2EE]">
                      AERIS Care+ 两年全方位声学保障
                    </span>
                    <span className="block mt-1 text-[12px] leading-[1.6] text-[#A6A29A]">
                      含每年 1 次免费原厂记忆海绵耳罩焕新、意外损坏低价换新与电池容量保障。
                    </span>
                  </div>
                </div>
                <span className="font-[family-name:var(--font-mono)] text-[14px] tabular-nums text-[#E8D4B7] shrink-0">
                  +¥{CARE_PLUS_PRICE}
                </span>
              </button>
            </div>

            {/* 行动按钮（移动端保证 >=48px 独立饱满高度，不被 flex-1 纵向压扁） */}
            <div className="pt-8 flex flex-col sm:flex-row gap-3.5">
              <button
                type="button"
                onClick={onAddToCart}
                className="w-full sm:flex-1 shrink-0 inline-flex items-center justify-center gap-2.5 h-[52px] min-h-[52px] px-6 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors cursor-pointer"
              >
                <ShoppingBag size={18} weight="light" aria-hidden="true" />
                <span>加入购物袋</span>
              </button>

              <button
                type="button"
                onClick={onBuyNow}
                className="w-full sm:flex-1 shrink-0 inline-flex items-center justify-center h-[52px] min-h-[52px] px-6 rounded-full bg-[#C8AA82] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors cursor-pointer"
              >
                立即结算
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-[#A6A29A]">
              <span className="inline-flex items-center gap-1.5">
                <Truck size={15} weight="light" className="text-[#C8AA82]" aria-hidden="true" />
                顺丰次日达免运费
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check size={15} weight="light" className="text-[#C8AA82]" aria-hidden="true" />
                30 天无理由试听退换
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={15} weight="light" className="text-[#C8AA82]" aria-hidden="true" />
                官方二年质保
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
