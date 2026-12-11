/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  Pause,
  RotateCcw,
  FastForward,
  Download,
  Upload,
  Trash2,
  BookOpen,
  Volume2,
  VolumeX,
  Undo2,
  Redo2,
  Activity,
  Zap,
  Waves,
  Palette,
  HelpCircle,
  MoreHorizontal,
  Tag,
} from 'lucide-react';
import { CircuitPreset } from '../engine/presetCircuits';
import { PWAInstallButton } from './PWAInstallButton';

interface ToolbarProps {
  isRunning: boolean;
  onToggleRun: () => void;
  onStepOnce: () => void;
  onReset: () => void;
  onClearCanvas: () => void;
  simSpeed: number;
  onSpeedChange: (speed: number) => void;
  flowMode: 'conventional' | 'electron' | 'none';
  onToggleFlowMode: () => void;
  showVoltColors: boolean;
  onToggleVoltColors: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  presets: CircuitPreset[];
  onLoadPreset: (preset: CircuitPreset) => void;
  onExportJson: () => void;
  onImportJson: () => void;
  onOpenHelp: () => void;
  onOpenReleaseNotes?: () => void;
  hasUnseenReleaseNotes?: boolean;
  isScopeOpen?: boolean;
  onToggleScope?: () => void;
  onAppInstalled?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  isRunning,
  onToggleRun,
  onStepOnce,
  onReset,
  onClearCanvas,
  simSpeed,
  onSpeedChange,
  flowMode,
  onToggleFlowMode,
  showVoltColors,
  onToggleVoltColors,
  soundEnabled,
  onToggleSound,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  presets,
  onLoadPreset,
  onExportJson,
  onImportJson,
  onOpenHelp,
  onOpenReleaseNotes,
  hasUnseenReleaseNotes = false,
  isScopeOpen = false,
  onToggleScope,
  onAppInstalled,
}) => {
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState<boolean>(false);
  const rightControlsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPresetsOpen && !isMoreMenuOpen) return;
    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (rightControlsRef.current && !rightControlsRef.current.contains(e.target as Node)) {
        setIsPresetsOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPresetsOpen(false);
        setIsMoreMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('touchstart', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPresetsOpen, isMoreMenuOpen]);

  const cycleSpeed = () => {
    if (simSpeed <= 0.6) onSpeedChange(1.0);
    else if (simSpeed <= 1.2) onSpeedChange(2.0);
    else onSpeedChange(0.5);
  };

  return (
    <header className="h-11 bg-[#18181b] border-b border-[#27272a] px-3 sm:px-4 flex items-center justify-between gap-3 select-none z-30 shrink-0">
      {/* Brand Wordmark */}
      <div className="flex items-center gap-2 shrink-0">
        <img
          src="/icons/ohm-e-logo.png"
          alt="Ohm-E"
          width={28}
          height={28}
          className="w-7 h-7 rounded-md object-contain shrink-0 select-none"
          draggable={false}
        />
        <span className="font-display font-bold text-[15px] tracking-tight text-[#fafafa] hidden sm:inline whitespace-nowrap">
          Ohm-E
        </span>
      </div>

      {/* Center Transport & Bench Calibration (Borderless Controls) */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
        <button
          onClick={onToggleRun}
          className={`px-3 py-1 rounded flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer shrink-0 text-xs font-semibold whitespace-nowrap ${
            isRunning
              ? 'bg-[#27272a] hover:bg-[#323238] text-[#f4f4f5]'
              : 'bg-[#f97316] hover:bg-[#fb923c] text-[#09090b]'
          }`}
          title={isRunning ? 'Pause simulation (Space)' : 'Run simulation (Space)'}
          aria-label={isRunning ? 'Pause simulation' : 'Run simulation'}
        >
          {isRunning ? (
            <Pause className="w-3.5 h-3.5 fill-current text-[#f97316]" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
          <span>{isRunning ? 'Pause' : 'Run'}</span>
        </button>

        <button
          onClick={onStepOnce}
          disabled={isRunning}
          title="Single step forward"
          aria-label="Single step forward"
          className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none active:scale-[0.96] transition-all cursor-pointer shrink-0"
        >
          <FastForward className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onReset}
          title="Restart simulation from t=0"
          aria-label="Restart simulation"
          className="px-2 py-1 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.08] active:scale-[0.97] text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Restart</span>
        </button>

        <div className="w-px h-4 bg-[#27272a] mx-1.5 shrink-0" />

        <button
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          aria-label="Undo"
          className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none active:scale-[0.96] transition-all cursor-pointer shrink-0"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          aria-label="Redo"
          className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.08] disabled:opacity-25 disabled:pointer-events-none active:scale-[0.96] transition-all cursor-pointer shrink-0"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>

        <div className="hidden md:block w-px h-4 bg-[#27272a] mx-1.5 shrink-0" />

        {/* Desktop Calibration & Scope Controls */}
        <div className="hidden md:flex items-center gap-0.5 shrink-0">
          <button
            onClick={cycleSpeed}
            title={`Simulation Speed: ${simSpeed.toFixed(1)}x (Click to cycle 0.5x, 1x, 2x)`}
            aria-label={`Simulation Speed: ${simSpeed.toFixed(1)}x`}
            className="px-2 py-1 rounded hover:bg-white/[0.08] active:scale-[0.97] text-[#d4d4d8] hover:text-white flex items-center gap-1 text-[11px] font-mono transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 text-[#f97316]" />
            <span>{simSpeed.toFixed(1)}x</span>
          </button>

          <button
            onClick={onToggleFlowMode}
            title={`Current flow particles: ${flowMode} (Click to toggle)`}
            aria-label={`Current flow mode: ${flowMode}`}
            className="px-2 py-1 rounded hover:bg-white/[0.08] active:scale-[0.97] text-xs text-[#d4d4d8] hover:text-white flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Waves
              className={`w-3.5 h-3.5 ${
                flowMode === 'conventional'
                  ? 'text-[#f97316]'
                  : flowMode === 'electron'
                  ? 'text-[#fafafa]'
                  : 'text-[#52525b]'
              }`}
            />
            <span className="capitalize">{flowMode}</span>
          </button>

          <button
            onClick={onToggleVoltColors}
            title={`Color wires by voltage: ${showVoltColors ? 'Enabled' : 'Disabled'} (Click to toggle)`}
            aria-label={`Voltage colors: ${showVoltColors ? 'On' : 'Off'}`}
            className={`px-2 py-1 rounded active:scale-[0.97] text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
              showVoltColors
                ? 'bg-[#27272a] text-[#fafafa]'
                : 'text-[#71717a] hover:text-[#d4d4d8] hover:bg-white/[0.06]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Volts</span>
          </button>

          {/* Oscilloscope Toggle (Desktop quick-access; mobile uses selected component floating bar) */}
          {onToggleScope && (
            <button
              onClick={onToggleScope}
              title={isScopeOpen ? 'Hide Oscilloscope' : 'Open Multi-Channel Oscilloscope'}
              aria-label="Toggle Oscilloscope"
              className={`px-2.5 py-1 rounded active:scale-[0.97] text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                isScopeOpen
                  ? 'bg-[#fafafa] text-[#111113] font-semibold'
                  : 'text-[#d4d4d8] hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Activity className={`w-3.5 h-3.5 ${isScopeOpen ? 'text-[#f97316]' : 'text-[#a1a1aa]'}`} />
              <span className="hidden xl:inline">Scope</span>
            </button>
          )}
        </div>
      </div>

      {/* Right Utilities */}
      <div ref={rightControlsRef} className="flex items-center gap-1 shrink-0">
        {/* Preset Circuits Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setIsPresetsOpen(!isPresetsOpen);
              setIsMoreMenuOpen(false);
            }}
            className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1.5 active:scale-[0.97] transition-all cursor-pointer shrink-0 whitespace-nowrap ${
              isPresetsOpen
                ? 'bg-[#fafafa] text-[#111113]'
                : 'bg-[#27272a] hover:bg-[#323238] text-[#e4e4e7]'
            }`}
            title="Load Example Circuit Presets"
            aria-label="Preset Circuits"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Circuits</span>
          </button>

          <AnimatePresence>
            {isPresetsOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 mt-1.5 w-72 bg-[#1c1c21] ring-1 ring-white/[0.08] rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.75)] overflow-hidden z-50"
              >
                <div className="px-3.5 py-2 border-b border-[#27272a] text-[11px] font-medium text-[#71717a] bg-[#16161a]">
                  Example Circuits
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#27272a]">
                  {presets.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onLoadPreset(p);
                        setIsPresetsOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#25252b] transition-colors group cursor-pointer"
                    >
                      <div className="font-medium text-xs text-[#f4f4f5] group-hover:text-white">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-[#71717a] line-clamp-1 mt-0.5">
                        {p.description}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Direct Utilities */}
        <div className="hidden lg:flex items-center gap-0.5">
          <div className="w-px h-4 bg-[#27272a] mx-1" />

          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute buzzer audio' : 'Enable buzzer audio'}
            aria-label={soundEnabled ? 'Mute buzzer audio' : 'Enable buzzer audio'}
            className={`p-1.5 rounded active:scale-[0.96] transition-all cursor-pointer shrink-0 ${
              soundEnabled
                ? 'bg-[#27272a] text-[#fafafa]'
                : 'text-[#71717a] hover:text-[#e4e4e7] hover:bg-white/[0.07]'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onExportJson}
            title="Export Circuit (JSON, PDF, PNG, Chip, PCB)"
            aria-label="Export Circuit"
            className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.07] active:scale-[0.96] transition-all cursor-pointer shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onImportJson}
            title="Import Circuit File (.json)"
            aria-label="Import Circuit File"
            className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.07] active:scale-[0.96] transition-all cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onClearCanvas}
            title="Clear canvas"
            aria-label="Clear canvas"
            className="p-1.5 rounded text-[#a1a1aa] hover:text-[#f87171] hover:bg-[#f87171]/10 active:scale-[0.96] transition-all cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {onOpenReleaseNotes && (
            <button
              onClick={onOpenReleaseNotes}
              title="Release Notes & Updates"
              aria-label="Release Notes"
              className="relative p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.07] active:scale-[0.96] transition-all cursor-pointer shrink-0"
            >
              <Tag className="w-3.5 h-3.5" />
              {hasUnseenReleaseNotes && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#f97316]" />
              )}
            </button>
          )}

          <button
            onClick={onOpenHelp}
            title="Help, User Guide & Keyboard Shortcuts"
            aria-label="Help & Guide"
            className="ml-1 px-2.5 py-1 rounded bg-[#27272a] hover:bg-[#323238] text-[#e4e4e7] text-xs font-medium flex items-center gap-1.5 active:scale-[0.97] transition-all cursor-pointer shrink-0 whitespace-nowrap"
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#a1a1aa]" />
            <span className="hidden sm:inline">Help</span>
          </button>

          <PWAInstallButton variant="toolbar" onInstalled={onAppInstalled} />
        </div>

        {/* Mobile/Tablet More Actions Menu */}
        <div className="relative lg:hidden">
          <button
            onClick={() => {
              setIsMoreMenuOpen(!isMoreMenuOpen);
              setIsPresetsOpen(false);
            }}
            className="relative p-1.5 sm:p-2 rounded bg-[#27272a] hover:bg-[#323238] text-[#e4e4e7] active:scale-[0.96] transition-all cursor-pointer shrink-0"
            title="More Options"
            aria-label="More Options"
          >
            <MoreHorizontal className="w-4 h-4" />
            {hasUnseenReleaseNotes && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#f97316]" />
            )}
          </button>

          <AnimatePresence>
            {isMoreMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 mt-1.5 w-60 bg-[#1c1c21] ring-1 ring-white/[0.08] rounded-lg shadow-[0_20px_50px_rgba(0,0,0,0.75)] p-3 z-50 space-y-3 text-xs text-[#e4e4e7]"
              >
                {/* Simulation Speed */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] text-[#71717a]">
                    <span>Speed</span>
                    <span className="font-mono text-[#f4f4f5]">{simSpeed.toFixed(1)}x</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-0.5 bg-[#111113] rounded-md">
                    {[0.5, 1.0, 2.0].map((s) => (
                      <button
                        key={s}
                        onClick={() => onSpeedChange(s)}
                        className={`py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                          Math.abs(simSpeed - s) < 0.05
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles */}
                <div className="pt-2 border-t border-[#27272a] space-y-0.5">
                  <button
                    onClick={onToggleFlowMode}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/[0.06] text-left cursor-pointer"
                  >
                    <span className="text-[11px] text-[#a1a1aa]">Current Flow</span>
                    <span className="font-mono text-[#f4f4f5] capitalize">{flowMode}</span>
                  </button>
                  <button
                    onClick={onToggleVoltColors}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/[0.06] text-left cursor-pointer"
                  >
                    <span className="text-[11px] text-[#a1a1aa]">Volt Colors</span>
                    <span className="font-mono text-[#f4f4f5]">{showVoltColors ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    onClick={onToggleSound}
                    className="w-full flex items-center justify-between px-2 py-1.5 rounded hover:bg-white/[0.06] text-left cursor-pointer"
                  >
                    <span className="text-[11px] text-[#a1a1aa]">Audio Tone</span>
                    <span className="font-mono text-[#f4f4f5]">{soundEnabled ? 'ON' : 'MUTED'}</span>
                  </button>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-[#27272a] grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      onExportJson();
                      setIsMoreMenuOpen(false);
                    }}
                    className="p-2 rounded bg-[#27272a] hover:bg-[#323238] text-[11px] flex items-center justify-center gap-1.5 text-[#f4f4f5] transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Export</span>
                  </button>
                  <button
                    onClick={() => {
                      onImportJson();
                      setIsMoreMenuOpen(false);
                    }}
                    className="p-2 rounded bg-[#27272a] hover:bg-[#323238] text-[11px] flex items-center justify-center gap-1.5 text-[#f4f4f5] transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Import</span>
                  </button>
                  <button
                    onClick={() => {
                      onOpenHelp();
                      setIsMoreMenuOpen(false);
                    }}
                    className="p-2 rounded bg-[#27272a] hover:bg-[#323238] text-[11px] flex items-center justify-center gap-1.5 text-[#f4f4f5] transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Guide</span>
                  </button>
                  {onOpenReleaseNotes && (
                    <button
                      onClick={() => {
                        onOpenReleaseNotes();
                        setIsMoreMenuOpen(false);
                      }}
                      className="relative p-2 rounded bg-[#27272a] hover:bg-[#323238] text-[11px] flex items-center justify-center gap-1.5 text-[#f4f4f5] transition-colors cursor-pointer"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Updates</span>
                      {hasUnseenReleaseNotes && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#f97316]" />
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      onClearCanvas();
                      setIsMoreMenuOpen(false);
                    }}
                    className={`${
                      onOpenReleaseNotes ? 'col-span-2' : ''
                    } p-2 rounded bg-[#2a181a] hover:bg-[#381e21] text-[#f87171] text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear Canvas</span>
                  </button>

                  <PWAInstallButton
                    variant="menu"
                    onInstalled={onAppInstalled}
                    onActionClick={() => setIsMoreMenuOpen(false)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
