import { useState } from 'react';
import { Minus, Plus } from '@phosphor-icons/react';
import { SPEC_CATEGORIES } from '../data/productData';

export function SpecsSection() {
  const [openIds, setOpenIds] = useState<string[]>(['audio', 'anc']);

  const toggleId = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allExpanded = openIds.length === SPEC_CATEGORIES.length;

  const toggleAll = () => {
    setOpenIds(allExpanded ? [] : SPEC_CATEGORIES.map((c) => c.id));
  };

  return (
    <section
      id="specs"
      className="bg-[#F4F2EE] text-[#141416] py-20 sm:py-28 lg:py-32 border-t border-black/8"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-black/14">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.24em] uppercase text-[#85653D]">
              06 · Technical Specifications
            </p>
            <h2 className="mt-4 text-[clamp(2rem,4.2vw,3.2rem)] font-medium tracking-[-0.03em] leading-[1.12] text-[#141416]">
              技术规格
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-2 self-start sm:self-auto h-10 px-5 rounded-full border border-black/20 text-[13px] font-medium text-[#141416] hover:border-[#85653D] hover:text-[#85653D] transition-colors cursor-pointer"
          >
            <span>{allExpanded ? '收起全部' : '展开全部'}</span>
          </button>
        </div>

        <div className="divide-y divide-black/12 border-b border-black/14">
          {SPEC_CATEGORIES.map((category) => {
            const isOpen = openIds.includes(category.id);
            return (
              <div key={category.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`spec-panel-${category.id}`}
                  onClick={() => toggleId(category.id)}
                  className="w-full py-6 sm:py-7 flex items-center justify-between gap-4 text-left hover:text-[#85653D] transition-colors cursor-pointer"
                >
                  <div className="flex items-baseline gap-4 sm:gap-8">
                    <span className="font-[family-name:var(--font-mono)] text-[12px] tracking-[0.18em] text-[#85653D] tabular-nums">
                      {category.index}
                    </span>
                    <div>
                      <span className="text-[19px] sm:text-[22px] font-medium tracking-[-0.015em]">
                        {category.title}
                      </span>
                      <span className="hidden sm:inline-block ml-4 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#52504B]">
                        {category.englishTitle}
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full border border-black/16 flex items-center justify-center shrink-0"
                  >
                    {isOpen ? <Minus size={15} weight="light" /> : <Plus size={15} weight="light" />}
                  </span>
                </button>

                <div
                  id={`spec-panel-${category.id}`}
                  data-open={isOpen ? 'true' : 'false'}
                  className="accordion-panel"
                >
                  <div className="accordion-inner">
                    <dl className="pb-8 sm:pl-14 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
                      {category.items.map((item) => (
                        <div
                          key={item.label}
                          className="pb-4 border-b border-black/8 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-4"
                        >
                          <dt className="text-[14px] text-[#52504B] shrink-0">{item.label}</dt>
                          <dd className="text-[14px] font-medium text-[#141416] tabular-nums sm:text-right">
                            {item.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
