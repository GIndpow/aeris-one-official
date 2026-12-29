import { useState } from 'react';
import { ArrowRight, Check } from '@phosphor-icons/react';
import { BrandMark } from './BrandMark';
import type { InfoModalContent } from './InfoModalDialog';

interface FooterProps {
  onOpenInfo: (content: InfoModalContent) => void;
}

export function Footer({ onOpenInfo }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#080809] text-[#F4F2EE] border-t border-white/10 pt-20 pb-12">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* 品牌理念 */}
          <div className="lg:col-span-4">
            <BrandMark tone="light" />
            <p className="mt-5 font-[family-name:var(--font-serif)] text-[20px] text-[#F4F2EE]/92">
              让声音回归纯粹。
            </p>
            <p className="mt-3 text-[13px] leading-[1.8] text-[#A6A29A] max-w-sm">
              AERIS 声学实验室专注于高端个人音频与工业设计。我们相信最好的科技应当退居幕后，让听者直面声音本身的温度与秩序。
            </p>
          </div>

          {/* 产品支持 */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#C8AA82]">
              产品支持
            </h3>
            <ul className="mt-5 space-y-3 text-[13px] text-[#B8B4AC]">
              {[
                {
                  label: '二年质保与维修',
                  modal: {
                    title: '二年官方质保与原厂维护',
                    englishLabel: 'WARRANTY & SERVICE',
                    paragraphs: [
                      'AERIS ONE 享有自签收之日起 24 个月官方硬件质保服务，涵盖声学单元、降噪电路与结构转轴非人为故障。',
                      '如需寄修或耳罩更换服务，可通过官方客服专线预约顺丰上门取件。',
                    ],
                    details: [
                      { label: '服务热线', value: '400-880-2026（9:00–21:00）' },
                      { label: '耳罩焕新', value: '支持原厂磁吸耳罩单独订购' },
                    ],
                  },
                },
                {
                  label: '固件与 App 下载',
                  modal: {
                    title: 'AERIS Sound Companion',
                    englishLabel: 'FIRMWARE & APP',
                    paragraphs: [
                      '通过 AERIS 专属伴侣应用，可自定义五段参数均衡器、切换降噪自适应灵敏度，并获取最新蓝牙 5.4 LE Audio 固件更新。',
                    ],
                    details: [
                      { label: '当前最新固件', value: 'v2.4.1（优化空间追踪延迟）' },
                      { label: '支持平台', value: 'iOS 16+ / Android 12+' },
                    ],
                  },
                },
                {
                  label: '预约线下试听',
                  modal: {
                    title: 'AERIS 线下声学体验馆',
                    englishLabel: 'LISTENING ROOM',
                    paragraphs: [
                      '欢迎预约前往我们的城市声学体验空间，在专业消声试听室内亲自对比 AERIS ONE 三款配色与无损母带试音曲目。',
                    ],
                    details: [
                      { label: '上海体验馆', value: '静安区愚园路声学空间 12 号' },
                      { label: '北京体验馆', value: '朝阳区三里屯北区 N6 单元' },
                      { label: '深圳体验馆', value: '南山区万象天地设计廊 B1' },
                    ],
                  },
                },
              ].map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => onOpenInfo(link.modal)}
                    className="hover:text-[#F4F2EE] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* 联系方式与社群 */}
          <div className="lg:col-span-2">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#C8AA82]">
              联系与关注
            </h3>
            <ul className="mt-5 space-y-3 text-[13px] text-[#B8B4AC]">
              {[
                { label: '官方邮箱', detail: 'concierge@aeris-audio.example' },
                { label: '媒体合作', detail: 'press@aeris-audio.example' },
                { label: '微博 · @AERIS声学', detail: '关注获取产品幕后设计与试听活动' },
                { label: '小红书 · AERIS官方', detail: '查看全球建筑师与音乐人佩戴日记' },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenInfo({
                        title: item.label,
                        englishLabel: 'CONTACT & SOCIAL',
                        paragraphs: [`${item.label}：${item.detail}`, '感谢关注 AERIS，我们的声学顾问团队通常于 1 个工作日内回复您的来信。'],
                      })
                    }
                    className="hover:text-[#F4F2EE] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* 声学通讯订阅 */}
          <div className="lg:col-span-4">
            <h3 className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.2em] uppercase text-[#C8AA82]">
              声学期刊
            </h3>
            <p className="mt-5 text-[13px] leading-[1.7] text-[#A6A29A]">
              订阅 AERIS 季度声学通讯，抢先获知固件更新、设计师访谈与限量联名信息。
            </p>

            {subscribed ? (
              <div className="mt-5 inline-flex items-center gap-2 text-[13px] text-[#E8D4B7]">
                <Check size={16} weight="light" aria-hidden="true" />
                <span>已成功订阅（本地演示状态）</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-5 flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  电子邮箱地址
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#141416] border border-white/14 text-[13px] text-[#F4F2EE] placeholder:text-[#78746C] focus:border-[#C8AA82] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="提交订阅"
                  className="w-11 h-11 rounded-full bg-[#F4F2EE] text-[#0B0B0C] flex items-center justify-center hover:bg-[#E8D4B7] transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowRight size={16} weight="light" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] text-[#7E7A72]">
          <p>© 2026 AERIS Audio Laboratory. 虚构旗舰产品概念官网演示。</p>
          <div className="flex flex-wrap gap-6">
            {['隐私说明', '销售条款', '无障碍声明'].map((label) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  onOpenInfo({
                    title: label,
                    englishLabel: 'LEGAL & ACCESSIBILITY',
                    paragraphs: [
                      '本网站为 AERIS ONE 概念产品前端展示项目，所有订单、订阅与音频测试均在本地浏览器完成，不收集真实个人隐私数据。',
                      '页面严格遵循 WCAG 对比度、键盘焦点导航与减弱动态效果（prefers-reduced-motion）标准构建。',
                    ],
                  })
                }
                className="hover:text-[#F4F2EE] transition-colors cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
