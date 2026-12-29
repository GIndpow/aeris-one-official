import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from '@phosphor-icons/react';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 视差轻移（首屏文字与主图立即可见，避免刚加载截屏或慢设备看到半透明闪烁）
        gsap.fromTo(
          imageWrapRef.current,
          { scale: 1.03 },
          { scale: 1, duration: 1.1, ease: 'power2.out' }
        );

        gsap.from('.hero-stagger', {
          y: 16,
          duration: 0.72,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
        });

        gsap.to(imageWrapRef.current, {
          yPercent: 8,
          scale: 1.03,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] flex flex-col justify-between bg-[#0B0B0C] text-[#F4F2EE] overflow-hidden"
    >
      {/* 主视觉渲染层（仅平板与桌面端全幅铺底，移动端使用下方独立精致构图框） */}
      <div
        ref={imageWrapRef}
        className="hidden sm:block absolute inset-0 pointer-events-none select-none will-change-transform"
      >
        <div className="hero-float w-full h-full">
          <img
            src="./images/hero-obsidian.png"
            alt="AERIS ONE 曜石黑旗舰级无线主动降噪头戴式耳机"
            fetchPriority="high"
            width={1440}
            height={810}
            className="w-full h-full object-cover object-[72%_46%] sm:object-[64%_50%] opacity-95"
          />
        </div>
        {/* 精密暗调渐变遮罩，全宽覆盖避免出现纵向硬边接缝 */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/65 via-48% to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0B0C] to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0B0B0C]/85 to-transparent"
        />
      </div>

      {/* 顶部占位（匹配固定导航高度） */}
      <div className="h-24 shrink-0" aria-hidden="true" />

      {/* 核心叙事区 */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 lg:py-16">
        <div className="max-w-2xl">
          <p className="hero-stagger inline-flex items-center gap-3 font-[family-name:var(--font-mono)] text-[11px] sm:text-[12px] tracking-[0.26em] uppercase text-[#E8D4B7]">
            <span className="inline-block w-8 h-px bg-[#C8AA82]" aria-hidden="true" />
            Flagship Acoustic Engineering
          </p>

          <h1 className="hero-stagger mt-5 font-[family-name:var(--font-display)] text-[clamp(3.3rem,8.4vw,7.4rem)] font-light tracking-[-0.04em] leading-[0.95] text-[#F4F2EE]">
            AERIS
            <span className="block font-medium text-[#F4F2EE]">ONE</span>
          </h1>

          <p className="hero-stagger mt-6 font-[family-name:var(--font-serif)] text-[clamp(1.35rem,2.5vw,2.1rem)] font-normal tracking-[0.04em] text-[#F4F2EE]/94">
            让声音回归纯粹。
          </p>

          <p className="hero-stagger mt-4 max-w-[32rem] text-[15px] sm:text-[16px] leading-[1.75] text-[#B8B4AC]">
            40mm 定制镀铍声学单元、航空级 6061 铝合金一体机身与 60 小时恒久续航。将消声室的静谧秩序，戴入每一段日常旅途。
          </p>

          {/* 移动端专属产品展示（避免被文字完全覆盖） */}
          <div className="hero-stagger mt-6 sm:hidden relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0E0E10]">
            <img
              src="./images/hero-obsidian.png"
              alt="AERIS ONE 曜石黑旗舰级无线主动降噪头戴式耳机"
              fetchPriority="high"
              width={1440}
              height={810}
              className="w-full h-full object-cover object-[76%_48%]"
            />
          </div>

          <div className="hero-stagger mt-7 sm:mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#purchase"
              className="inline-flex items-center gap-2.5 h-12 px-7 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors cursor-pointer"
            >
              <span>立即选购</span>
              <span className="font-[family-name:var(--font-mono)] tabular-nums text-[13px] opacity-80">
                ¥3,299
              </span>
            </a>

            <a
              href="#design"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-white/22 text-[#F4F2EE] text-[14px] tracking-[0.04em] hover:border-[#C8AA82] hover:text-[#E8D4B7] transition-colors cursor-pointer"
            >
              <span>探索声学工艺</span>
              <ArrowUpRight size={16} weight="light" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* 底部精密工程标尺与滚动引导 */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-8 sm:pb-10">
        <div className="pt-5 border-t border-white/12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-4">
            {[
              { k: 'DRIVER', v: '40 mm 镀铍' },
              { k: 'HI-RES', v: '24bit / 96kHz' },
              { k: 'BATTERY', v: '60 小时续航' },
              { k: 'WEIGHT', v: '298 g' },
            ].map((item) => (
              <div key={item.k}>
                <dt className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] text-[#A6A29A]">
                  {item.k}
                </dt>
                <dd className="mt-1 text-[13px] sm:text-[14px] font-medium tabular-nums text-[#F4F2EE]">
                  {item.v}
                </dd>
              </div>
            ))}
          </dl>

          <a
            href="#design"
            className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#A6A29A] hover:text-[#E8D4B7] transition-colors shrink-0 cursor-pointer"
          >
            <span>向下探索</span>
            <ArrowDown size={14} weight="light" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
