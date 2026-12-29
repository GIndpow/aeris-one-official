import { useEffect, useState } from 'react';
import { List, ShoppingBag, X } from '@phosphor-icons/react';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS = [
  { href: '#design', label: '工业美学' },
  { href: '#acoustics', label: '声学架构' },
  { href: '#anc', label: '主动降噪' },
  { href: '#performance', label: '续航性能' },
  { href: '#finishes', label: '配色美学' },
  { href: '#specs', label: '技术规格' },
];

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0B0B0C]/82 backdrop-blur-md border-b border-white/10 py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
        <a
          href="#hero"
          aria-label="返回 AERIS ONE 顶部"
          className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C8AA82] rounded-sm"
        >
          <BrandMark tone="light" />
        </a>

        <nav aria-label="主导航" className="hidden lg:flex items-center gap-7 xl:gap-8">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[13px] tracking-[0.08em] text-[#F4F2EE]/76 hover:text-[#F4F2EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`打开购物袋，当前 ${cartCount} 件商品`}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 text-[#F4F2EE] hover:border-[#C8AA82]/70 hover:text-[#E8D4B7] transition-colors cursor-pointer"
          >
            <ShoppingBag size={18} weight="light" aria-hidden="true" />
            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8AA82] text-[#0B0B0C] font-[family-name:var(--font-mono)] text-[10px] font-medium tabular-nums flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </button>

          <a
            href="#purchase"
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[13px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors whitespace-nowrap cursor-pointer"
          >
            立即选购
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-white/15 text-[#F4F2EE] hover:border-[#C8AA82]/70 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X size={18} weight="light" aria-hidden="true" />
            ) : (
              <List size={18} weight="light" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 移动端展开导航 */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0E0E10]/96 backdrop-blur-lg border-t border-white/10 mt-3 px-6 py-6">
          <nav aria-label="移动端主导航" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 border-b border-white/8 text-[15px] tracking-[0.06em] text-[#F4F2EE]/88 hover:text-[#E8D4B7] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#purchase"
              onClick={() => setMobileOpen(false)}
              className="mt-5 inline-flex items-center justify-center h-11 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em]"
            >
              立即选购 · ¥3,299
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
