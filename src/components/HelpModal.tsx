/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  RotateCw,
  GitCommit,
  ToggleLeft,
  X,
} from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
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
                    Ohm-E Quick Guide &amp; Shortcuts
                  </h2>
                  <p className="text-[11px] text-[#71717a] mt-0.5">
                    Interactive Electronics Bench Reference
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Close guide"
                className="p-1.5 rounded text-[#71717a] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="divide-y divide-[#27272a] text-xs overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#27272a]">
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-[#fafafa]">
                    <GitCommit className="w-4 h-4 text-[#f97316] shrink-0" />
                    <span>Drag-and-Drop Wiring</span>
                  </div>
                  <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                    Click or drag from any component terminal ring to start a wire, then click another pin or existing wire midpoint to route orthogonally around components.
                  </p>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-[#fafafa]">
                    <Activity className="w-4 h-4 text-[#f97316] shrink-0" />
                    <span>Multi-Channel Oscilloscope</span>
                  </div>
                  <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                    Open Scope on any selected component or wire to monitor up to 3 channels simultaneously with live V/I traces, auto-scale, and frequency readout.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#27272a]">
                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-[#fafafa]">
                    <ToggleLeft className="w-4 h-4 text-[#f97316] shrink-0" />
                    <span>Interactive Bench Parts</span>
                  </div>
                  <p className="text-[#a1a1aa] text-[11px] leading-relaxed">
                    Click switches and push buttons directly on the schematic. Adjust potentiometer wipers and environmental sensors live with the floating slider.
                  </p>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center gap-2 font-semibold text-[#fafafa]">
                    <RotateCw className="w-4 h-4 text-[#f97316] shrink-0" />
                    <span className="hidden sm:inline">Keyboard &amp; Navigation</span>
                    <span className="sm:hidden">Touch Gestures &amp; Controls</span>
                  </div>
                  <p className="text-[#a1a1aa] text-[11px] leading-relaxed hidden sm:block">
                    <kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">Space</kbd> Run/Pause,{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">R</kbd> Rotate,{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">Del</kbd> Delete,{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">Esc</kbd> Deselect,{' '}
                    <kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">Ctrl+Z</kbd>/<kbd className="px-1.5 py-0.5 rounded bg-[#111113] font-mono text-[#fafafa]">Y</kbd> Undo/Redo.
                  </p>
                  <p className="text-[#a1a1aa] text-[11px] leading-relaxed sm:hidden">
                    Tap a component to select and rotate, inspect, or delete. Tap pins to connect wires. Pinch to zoom and drag with two fingers to pan.
                  </p>
                </div>
              </div>

              <div className="px-4 py-3.5 bg-[#141417] text-[11px] text-[#a1a1aa] leading-relaxed">
                <span className="font-semibold text-[#fafafa]">Transient Solver Engine: </span>
                Modified Nodal Analysis (MNA) with Newton-Raphson non-linear semiconductor convergence and backward Euler integration at 50 µs steps.
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[#27272a] bg-[#141417] flex justify-end">
              <button
                onClick={onClose}
                className="px-4 py-1.5 rounded bg-[#fafafa] hover:bg-white active:scale-[0.98] text-[#111113] font-semibold text-xs transition-all cursor-pointer"
              >
                Back to Workbench
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
