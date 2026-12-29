import { useEffect, useRef } from 'react';
import { X } from '@phosphor-icons/react';

export interface InfoModalContent {
  title: string;
  englishLabel: string;
  paragraphs: string[];
  details?: { label: string; value: string }[];
}

interface InfoModalDialogProps {
  content: InfoModalContent | null;
  onClose: () => void;
}

export function InfoModalDialog({ content, onClose }: InfoModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (content && !dialog.open) {
      dialog.showModal();
    } else if (!content && dialog.open) {
      dialog.close();
    }
  }, [content]);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="info-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="center-modal text-[#F4F2EE]"
    >
      {content && (
        <div className="p-7 sm:p-9">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.22em] uppercase text-[#C8AA82]">
                {content.englishLabel}
              </p>
              <h2 id="info-modal-title" className="mt-2 text-[22px] font-medium text-[#F4F2EE]">
                {content.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="关闭窗口"
              className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center hover:border-[#C8AA82] cursor-pointer"
            >
              <X size={16} weight="light" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {content.paragraphs.map((text, idx) => (
              <p key={idx} className="text-[14px] leading-[1.8] text-[#B8B4AC]">
                {text}
              </p>
            ))}
          </div>

          {content.details && content.details.length > 0 && (
            <dl className="mt-6 rounded-xl bg-white/4 border border-white/10 p-4 space-y-2.5 text-[13px]">
              {content.details.map((row) => (
                <div key={row.label} className="flex justify-between gap-4">
                  <dt className="text-[#A6A29A]">{row.label}</dt>
                  <dd className="text-[#F4F2EE] font-medium text-right">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-7 flex justify-end">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="h-10 px-6 rounded-full bg-[#F4F2EE] text-[#0B0B0C] text-[13px] font-medium hover:bg-[#E8D4B7] transition-colors cursor-pointer"
            >
              知道了
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
