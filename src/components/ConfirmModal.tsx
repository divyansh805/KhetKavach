import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  destructive = false,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-[#183D2B]/60 backdrop-blur-xs"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-xl bg-[#F5F0E6] border border-[#183D2B]/15 p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8A72E]/25 text-[#183D2B]">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3
                  id="confirm-modal-title"
                  className="font-display text-xl font-bold text-[#183D2B]"
                >
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCancel}
                aria-label="Close dialog"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#183D2B]/70 hover:bg-[#183D2B]/8 hover:text-[#183D2B] focus-visible:outline-2 focus-visible:outline-[#E8A72E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-base leading-relaxed text-[#183D2B]/85">{description}</p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[44px] px-5 py-2.5 rounded-lg border border-[#183D2B]/25 text-base font-medium text-[#183D2B] hover:bg-[#183D2B]/8 transition-colors whitespace-nowrap shrink-0"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`min-h-[44px] px-5 py-2.5 rounded-lg text-base font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  destructive
                    ? 'bg-[#E8A72E] text-[#183D2B] hover:bg-[#E8A72E]/90'
                    : 'bg-[#183D2B] text-[#F5F0E6] hover:bg-[#23543C]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
