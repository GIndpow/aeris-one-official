import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash,
  X,
} from '@phosphor-icons/react';
import { CARE_PLUS_PRICE, FINISH_OPTIONS, PRODUCT_PRICE, type FinishId } from '../data/productData';

export interface CartItem {
  id: string;
  finishId: FinishId;
  carePlus: boolean;
  engraving: string;
  quantity: number;
}

interface CartCheckoutDialogProps {
  open: boolean;
  initialStep?: 'cart' | 'checkout';
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClearCart: () => void;
}

export function CartCheckoutDialog({
  open,
  initialStep = 'cart',
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
}: CartCheckoutDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>(initialStep);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [payMethod, setPayMethod] = useState<'alipay' | 'wechat' | 'card'>('alipay');
  const [errorMsg, setErrorMsg] = useState('');
  const [orderSnapshot, setOrderSnapshot] = useState<{
    orderNo: string;
    total: number;
    eta: string;
    receiver: string;
  } | null>(null);

  // 原生 <dialog> showModal / close 同步
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const prevOpen = open;
    if (open) {
      setStep(initialStep);
      setErrorMsg('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
    void prevOpen;
  }, [open, initialStep]);

  // Safari 不支持 closedby="any" 时的 pointer 降级外部点击关闭
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const subtotal = items.reduce((sum, item) => {
    const unit = PRODUCT_PRICE + (item.carePlus ? CARE_PLUS_PRICE : 0);
    return sum + unit * item.quantity;
  }, 0);

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('请完整填写收货人姓名、联系电话与配送地址。');
      return;
    }
    if (!/^1\d{10}$/.test(phone.trim())) {
      setErrorMsg('请输入有效的 11 位手机号码。');
      return;
    }
    setErrorMsg('');
    const orderNo = `AR-${Date.now().toString().slice(-8)}`;
    const etaDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    const eta = `${etaDate.getMonth() + 1} 月 ${etaDate.getDate()} 日`;
    setOrderSnapshot({
      orderNo,
      total: subtotal,
      eta,
      receiver: name.trim(),
    });
    onClearCart();
    setStep('success');
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="cart-dialog-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="drawer-dialog text-[#F4F2EE]"
    >
      {/* 顶部标题栏 */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          {step === 'checkout' && (
            <button
              type="button"
              onClick={() => setStep('cart')}
              aria-label="返回购物袋"
              className="w-8 h-8 rounded-full border border-white/15 flex items-center justify-center hover:border-[#C8AA82] cursor-pointer"
            >
              <ArrowLeft size={15} weight="light" aria-hidden="true" />
            </button>
          )}
          <h2 id="cart-dialog-title" className="text-[18px] font-medium tracking-[0.02em]">
            {step === 'cart' && `购物袋 (${items.reduce((s, i) => s + i.quantity, 0)})`}
            {step === 'checkout' && '确认订单与配送'}
            {step === 'success' && '订单已确认'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="关闭购物袋"
          className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center hover:border-[#C8AA82] hover:text-[#E8D4B7] transition-colors cursor-pointer"
        >
          <X size={16} weight="light" aria-hidden="true" />
        </button>
      </div>

      {/* 内容主体 */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {step === 'cart' && (
          <>
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <ShoppingBag size={40} weight="light" className="text-[#A6A29A]/60" aria-hidden="true" />
                <p className="mt-4 text-[15px] text-[#B8B4AC]">购物袋暂时为空</p>
                <a
                  href="#purchase"
                  onClick={() => dialogRef.current?.close()}
                  className="mt-6 inline-flex items-center justify-center h-10 px-6 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[13px] font-medium hover:bg-[#E8D4B7] transition-colors"
                >
                  前往定制选购
                </a>
              </div>
            ) : (
              <ul className="space-y-5">
                {items.map((item) => {
                  const finish =
                    FINISH_OPTIONS.find((f) => f.id === item.finishId) ?? FINISH_OPTIONS[0];
                  const unitPrice = PRODUCT_PRICE + (item.carePlus ? CARE_PLUS_PRICE : 0);
                  return (
                    <li
                      key={item.id}
                      className="pb-5 border-b border-white/10 flex gap-4 items-start"
                    >
                      <img
                        src={finish.image}
                        alt={finish.imageAlt}
                        width={96}
                        height={72}
                        className="w-24 h-[72px] rounded-xl object-cover border border-white/10 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-[14px] font-medium text-[#F4F2EE]">
                              AERIS ONE · {finish.name}
                            </h3>
                            <p className="mt-0.5 text-[12px] text-[#A6A29A]">
                              {item.carePlus ? '含 AERIS Care+ 两年保障' : '标准二年官方质保'}
                            </p>
                            {item.engraving && (
                              <p className="mt-1 font-[family-name:var(--font-mono)] text-[11px] text-[#E8D4B7] truncate">
                                镌刻：{item.engraving}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(item.id)}
                            aria-label={`移除 AERIS ONE ${finish.name}`}
                            className="p-1.5 text-[#A6A29A] hover:text-[#F4F2EE] transition-colors cursor-pointer"
                          >
                            <Trash size={15} weight="light" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center gap-2 rounded-full border border-white/14 px-2 py-1">
                            <button
                              type="button"
                              aria-label="减少数量"
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
                            >
                              <Minus size={12} weight="light" aria-hidden="true" />
                            </button>
                            <span className="font-[family-name:var(--font-mono)] text-[12px] tabular-nums w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="增加数量"
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-white/10 cursor-pointer"
                            >
                              <Plus size={12} weight="light" aria-hidden="true" />
                            </button>
                          </div>

                          <span className="font-[family-name:var(--font-mono)] text-[14px] tabular-nums text-[#F4F2EE]">
                            ¥{(unitPrice * item.quantity).toLocaleString('zh-CN')}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-5">
            <p className="text-[12px] leading-[1.6] text-[#A6A29A] rounded-xl bg-white/5 border border-white/10 p-3.5">
              演示说明：本流程为前端模拟结算，不会产生真实扣款或向服务器上传您的个人信息。
            </p>

            <div>
              <label htmlFor="checkout-name" className="block text-[13px] text-[#B8B4AC] mb-2">
                收货人姓名
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：林致远"
                className="w-full h-11 px-4 rounded-xl bg-[#1A1A1E] border border-white/14 text-[14px] text-[#F4F2EE] focus:border-[#C8AA82] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-[13px] text-[#B8B4AC] mb-2">
                联系电话
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="13800138000"
                className="w-full h-11 px-4 rounded-xl bg-[#1A1A1E] border border-white/14 text-[14px] text-[#F4F2EE] focus:border-[#C8AA82] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-[13px] text-[#B8B4AC] mb-2">
                配送地址
              </label>
              <textarea
                id="checkout-address"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="省 / 市 / 区 / 街道门牌号"
                className="w-full p-4 rounded-xl bg-[#1A1A1E] border border-white/14 text-[14px] text-[#F4F2EE] focus:border-[#C8AA82] focus:outline-none resize-none"
              />
            </div>

            <div>
              <span className="block text-[13px] text-[#B8B4AC] mb-2">支付方式</span>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'alipay', label: '支付宝' },
                  { id: 'wechat', label: '微信支付' },
                  { id: 'card', label: '银行卡分期' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPayMethod(m.id as 'alipay' | 'wechat' | 'card')}
                    aria-pressed={payMethod === m.id}
                    className={`h-10 rounded-xl border text-[13px] transition-colors cursor-pointer ${
                      payMethod === m.id
                        ? 'border-[#C8AA82] bg-[#C8AA82]/14 text-[#E8D4B7]'
                        : 'border-white/12 bg-[#1A1A1E] text-[#B8B4AC] hover:border-white/30'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-[13px] text-[#F87171]">
                {errorMsg}
              </p>
            )}
          </form>
        )}

        {step === 'success' && orderSnapshot && (
          <div className="py-10 text-center flex flex-col items-center">
            <CheckCircle size={52} weight="light" className="text-[#C8AA82]" aria-hidden="true" />
            <h3 className="mt-5 text-[22px] font-medium text-[#F4F2EE]">感谢订购 AERIS ONE</h3>
            <p className="mt-2 text-[14px] leading-[1.7] text-[#A6A29A] max-w-xs">
              尊敬的 {orderSnapshot.receiver}，您的模拟订单已生成，预计于 {orderSnapshot.eta} 由顺丰专车送达。
            </p>

            <dl className="mt-8 w-full rounded-2xl bg-[#1A1A1E] border border-white/10 p-5 space-y-3 text-left text-[13px]">
              <div className="flex justify-between">
                <dt className="text-[#A6A29A]">订单编号</dt>
                <dd className="font-[family-name:var(--font-mono)] text-[#E8D4B7] tabular-nums">
                  {orderSnapshot.orderNo}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A6A29A]">实付金额（模拟）</dt>
                <dd className="font-[family-name:var(--font-mono)] text-[#F4F2EE] tabular-nums">
                  ¥{orderSnapshot.total.toLocaleString('zh-CN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#A6A29A]">配送服务</dt>
                <dd className="text-[#F4F2EE]">顺丰次日达 · 免运费</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="mt-8 h-11 px-8 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[13px] font-medium hover:bg-[#E8D4B7] transition-colors cursor-pointer"
            >
              返回官网继续探索
            </button>
          </div>
        )}
      </div>

      {/* 底部结算条 */}
      {items.length > 0 && step !== 'success' && (
        <div className="px-6 py-5 border-t border-white/10 bg-[#0F0F12] shrink-0">
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-[13px] text-[#A6A29A]">合计（免运费）</span>
            <span className="font-[family-name:var(--font-display)] text-[26px] font-light tabular-nums text-[#F4F2EE]">
              ¥{subtotal.toLocaleString('zh-CN')}
            </span>
          </div>

          {step === 'cart' ? (
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStep('checkout');
              }}
              className="w-full h-12 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors cursor-pointer"
            >
              前往模拟结算
            </button>
          ) : (
            <button
              type="submit"
              form="checkout-form"
              className="w-full h-12 rounded-full bg-[#C8AA82] text-[#0B0B0C] text-[14px] font-medium tracking-[0.04em] hover:bg-[#E8D4B7] transition-colors cursor-pointer"
            >
              确认提交订单（模拟）
            </button>
          )}
        </div>
      )}
    </dialog>
  );
}
