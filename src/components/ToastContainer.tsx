/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, Zap, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    accent: string;
    icon: React.ReactNode;
    title: string;
    desc: string;
  }
> = {
  success: {
    accent: 'bg-[#4ade80]',
    icon: <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0 mt-0.5" />,
    title: 'text-[#fafafa]',
    desc: 'text-[#a1a1aa]',
  },
  warning: {
    accent: 'bg-[#fbbf24]',
    icon: <AlertTriangle className="w-4 h-4 text-[#fbbf24] shrink-0 mt-0.5" />,
    title: 'text-[#fafafa]',
    desc: 'text-[#a1a1aa]',
  },
  error: {
    accent: 'bg-[#f87171]',
    icon: <Zap className="w-4 h-4 text-[#f87171] shrink-0 mt-0.5" />,
    title: 'text-[#fafafa]',
    desc: 'text-[#fca5a5]',
  },
  info: {
    accent: 'bg-[#f97316]',
    icon: <Info className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />,
    title: 'text-[#fafafa]',
    desc: 'text-[#a1a1aa]',
  },
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed top-14 left-1/2 -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0 z-[60] flex flex-col gap-2 w-[calc(100%-1.5rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role={toast.variant === 'error' || toast.variant === 'warning' ? 'alert' : 'status'}
              className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#1c1c21] ring-1 ring-white/[0.08] shadow-[0_14px_36px_rgba(0,0,0,0.7)]"
            >
              {style.icon}
              <div className="flex-1 min-w-0">
                <div className={`text-xs font-semibold leading-tight ${style.title}`}>
                  {toast.title}
                </div>
                {toast.description && (
                  <div className={`text-[11px] leading-snug mt-0.5 break-words ${style.desc}`}>
                    {toast.description}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-0.5 rounded text-[#71717a] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
