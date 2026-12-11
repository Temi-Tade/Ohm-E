/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Wrench, X, History } from 'lucide-react';
import {
  RELEASE_NOTES,
  ReleaseChangeCategory,
  ReleaseNoteEntry,
} from '../data/releaseNotes';

interface ReleaseNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_LABELS: Record<
  ReleaseChangeCategory,
  { label: string; colorClass: string }
> = {
  added: {
    label: 'Added',
    colorClass: 'text-[#4ade80]',
  },
  improved: {
    label: 'Improved',
    colorClass: 'text-[#f97316]',
  },
  fixed: {
    label: 'Fixed',
    colorClass: 'text-[#fbbf24]',
  },
};

const ReleaseSection: React.FC<{
  entry: ReleaseNoteEntry;
  isLatest: boolean;
}> = ({ entry, isLatest }) => (
  <div
    className={`py-4 px-5 space-y-2.5 ${
      isLatest ? 'bg-[#1c1c21]' : ''
    }`}
  >
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <div className="flex flex-wrap items-baseline gap-2">
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            isLatest ? 'text-[#f97316]' : 'text-[#a1a1aa]'
          }`}
        >
          v{entry.version}
        </span>
        <span className="text-[#52525b]" aria-hidden="true">
          ·
        </span>
        <h3 className="font-display font-semibold text-xs sm:text-sm text-[#fafafa]">
          {entry.title}
        </h3>
        {isLatest && (
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#4ade80]">
            Latest
          </span>
        )}
      </div>
      <span className="text-[11px] font-mono text-[#71717a] tabular-nums">
        {entry.date}
      </span>
    </div>

    <p className="text-[11px] text-[#a1a1aa] leading-relaxed">
      {entry.summary}
    </p>

    <ul className="space-y-1.5 pt-1">
      {entry.changes.map((item, idx) => {
        const cat = CATEGORY_LABELS[item.category];
        return (
          <li
            key={idx}
            className="grid grid-cols-[62px_1fr] gap-2 items-baseline text-[11px] leading-relaxed"
          >
            <span className={`font-mono text-[10px] font-semibold uppercase tracking-wide ${cat.colorClass}`}>
              {cat.label}
            </span>
            <span className="text-[#e4e4e7]">{item.text}</span>
          </li>
        );
      })}
    </ul>
  </div>
);

export const ReleaseNotesModal: React.FC<ReleaseNotesModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const [latest, ...previous] = RELEASE_NOTES;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#18181b] ring-1 ring-white/[0.08] w-full max-w-xl rounded-xl shadow-[0_24px_64px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col text-[#d4d4d8]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#27272a] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/ohm-e-logo.png"
                  alt="Ohm-E"
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-md object-contain shrink-0"
                  draggable={false}
                />
                <div>
                  <h2 className="font-display font-semibold text-sm text-[#fafafa]">
                    Release Notes
                  </h2>
                  <p className="text-[11px] text-[#71717a] mt-0.5">
                    Recent simulator improvements and component updates
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded text-[#71717a] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Close release notes"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="divide-y divide-[#27272a] overflow-y-auto max-h-[68vh]">
              {latest && <ReleaseSection entry={latest} isLatest />}

              {previous.length > 0 && (
                <div>
                  <div className="px-5 py-2 bg-[#141417] flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#71717a] border-b border-[#27272a]">
                    <History className="w-3 h-3" />
                    <span>Earlier Releases</span>
                  </div>
                  <div className="divide-y divide-[#27272a]">
                    {previous.map((entry) => (
                      <ReleaseSection
                        key={entry.version}
                        entry={entry}
                        isLatest={false}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[#27272a] bg-[#141417] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-[#71717a]">
                <Wrench className="w-3.5 h-3.5" />
                <span>Circuits auto-save locally</span>
              </div>
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded bg-[#fafafa] hover:bg-white active:scale-[0.98] text-[#111113] font-semibold text-xs transition-all cursor-pointer shrink-0"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
