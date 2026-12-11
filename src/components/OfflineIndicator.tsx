/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          role="status"
          aria-live="polite"
          className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-lg bg-[#1c1c21] ring-1 ring-white/[0.08] px-3 py-1.5 text-[11px] font-medium text-[#f4f4f5] shadow-[0_12px_32px_rgba(0,0,0,0.65)] pointer-events-none select-none"
        >
          <span className="w-2 h-2 rounded-full bg-[#fbbf24] shrink-0" />
          <span>Offline Mode · Cached bench active</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
