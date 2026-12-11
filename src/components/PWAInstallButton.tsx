/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'toolbar' | 'menu';
  onInstalled?: () => void;
  onActionClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'toolbar',
  onInstalled,
  onActionClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setShowIOSGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      onActionClick?.();
      if (accepted) {
        onInstalled?.();
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  return (
    <>
      {variant === 'menu' ? (
        <button
          onClick={handleClick}
          className="col-span-2 p-2 rounded bg-[#f97316] hover:bg-[#fb923c] active:scale-[0.98] text-[#09090b] font-semibold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isIOS ? 'Add to Home Screen' : 'Install App'}</span>
        </button>
      ) : (
        <button
          onClick={handleClick}
          title={isIOS ? 'Install Ohm-E on iPhone or iPad' : 'Install Ohm-E as an offline app'}
          aria-label="Install Ohm-E"
          className="px-2.5 py-1 rounded bg-[#27272a] hover:bg-[#323238] active:scale-[0.97] text-[#fafafa] text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 text-[#f97316]" />
          <span className="hidden xl:inline">{isIOS ? 'Install iOS' : 'Install'}</span>
        </button>
      )}

      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[#18181b] ring-1 ring-white/[0.08] w-full max-w-sm rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.8)] overflow-hidden text-[#d4d4d8]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-[#27272a] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/icons/ohm-e-logo.png"
                    alt="Ohm-E"
                    width={28}
                    height={28}
                    className="w-7 h-7 rounded-md object-contain shrink-0"
                    draggable={false}
                  />
                  <div>
                    <h3 className="font-display font-semibold text-sm text-[#fafafa]">
                      Install Ohm-E
                    </h3>
                    <p className="text-[11px] text-[#71717a]">iPhone &amp; iPad Safari</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="p-1.5 rounded text-[#71717a] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 text-xs text-[#a1a1aa]">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded bg-[#222227] flex items-center justify-center text-[#f97316] shrink-0 mt-0.5">
                    <Share className="w-3.5 h-3.5" />
                  </div>
                  <p className="leading-relaxed">
                    Tap the <span className="text-[#fafafa] font-medium">Share</span> button in
                    the Safari toolbar.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded bg-[#222227] flex items-center justify-center text-[#f97316] shrink-0 mt-0.5">
                    <PlusSquare className="w-3.5 h-3.5" />
                  </div>
                  <p className="leading-relaxed">
                    Scroll down and select{' '}
                    <span className="text-[#fafafa] font-medium">Add to Home Screen</span> to
                    launch Ohm-E fullscreen offline.
                  </p>
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#27272a] bg-[#141417] flex justify-end">
                <button
                  onClick={() => {
                    setShowIOSGuide(false);
                    onActionClick?.();
                  }}
                  className="px-4 py-1.5 rounded bg-[#fafafa] hover:bg-white active:scale-[0.98] text-[#111113] font-semibold text-xs transition-all cursor-pointer"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
