/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  X,
} from 'lucide-react';
import { ScopeSample, ScopeProbe } from '../types/circuit';
import { formatVoltage, formatCurrent } from './SchematicSymbols';

interface OscilloscopeProps {
  isOpen?: boolean;
  onClose?: () => void;
  samples: ScopeSample[];
  probes: ScopeProbe[];
  activeChannelIndex: number;
  onSelectChannel: (idx: number) => void;
  onRemoveProbe: (idx: number) => void;
  timebase: number; // seconds per division, e.g. 0.002 = 2ms/div
  onTimebaseChange: (val: number) => void;
  voltsPerDiv: number;
  onVoltsPerDivChange: (val: number) => void;
  offsetY: number;
  onOffsetYChange: (val: number) => void;
  coupling: 'dc' | 'ac';
  onCouplingChange: (val: 'dc' | 'ac') => void;
  isPaused: boolean;
  onTogglePause: () => void;
  onClearSamples: () => void;
  showVoltage: boolean;
  showCurrent: boolean;
  onToggleVoltage: () => void;
  onToggleCurrent: () => void;
}

const TIMEBASE_OPTIONS = [
  { label: '50 µs', val: 0.00005 },
  { label: '100 µs', val: 0.0001 },
  { label: '500 µs', val: 0.0005 },
  { label: '1 ms', val: 0.001 },
  { label: '2 ms', val: 0.002 },
  { label: '5 ms', val: 0.005 },
  { label: '10 ms', val: 0.01 },
  { label: '20 ms', val: 0.02 },
  { label: '50 ms', val: 0.05 },
  { label: '100 ms', val: 0.1 },
  { label: '500 ms', val: 0.5 },
  { label: '1 s', val: 1.0 },
];

const VOLTS_PER_DIV_OPTIONS = [
  { label: '10 mV', val: 0.01 },
  { label: '50 mV', val: 0.05 },
  { label: '100 mV', val: 0.1 },
  { label: '500 mV', val: 0.5 },
  { label: '1 V', val: 1.0 },
  { label: '2 V', val: 2.0 },
  { label: '5 V', val: 5.0 },
  { label: '10 V', val: 10.0 },
  { label: '20 V', val: 20.0 },
];

const CHANNEL_DEFAULT_COLORS = ['#f97316', '#06b6d4', '#10b981']; // VoltSim Orange, Cyan, Green

export const Oscilloscope: React.FC<OscilloscopeProps> = ({
  isOpen = true,
  onClose,
  samples,
  probes = [],
  activeChannelIndex = 0,
  onSelectChannel,
  onRemoveProbe,
  timebase,
  onTimebaseChange,
  voltsPerDiv,
  onVoltsPerDivChange,
  offsetY,
  onOffsetYChange,
  coupling,
  onCouplingChange,
  isPaused,
  onTogglePause,
  onClearSamples,
  showVoltage = true,
  showCurrent = false,
  onToggleVoltage,
  onToggleCurrent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasContainerRef = useRef<HTMLDivElement | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showControlsDrawer, setShowControlsDrawer] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'signal' | 'timebase' | 'trigger'>('signal');

  // Trigger settings
  const [triggerEdge, setTriggerEdge] = useState<'rising' | 'falling'>('rising');

  // Active channel probe
  const activeProbe = probes[activeChannelIndex] ?? probes[0] ?? null;
  const activeColor = activeProbe?.color || CHANNEL_DEFAULT_COLORS[activeChannelIndex] || '#f97316';

  // Measurements for active channel
  const measurements = useMemo(() => {
    if (probes.length === 0 || samples.length < 5) {
      return { vpp: 0, vrms: 0, vmax: 0, vmin: 0, freq: 0, vavg: 0, latest: 0, imax: 0, imin: 0, irms: 0, ilatest: 0 };
    }

    const vKey = `v${activeChannelIndex}` as keyof ScopeSample;
    const iKey = `i${activeChannelIndex}` as keyof ScopeSample;

    const vValues: number[] = [];
    const iValues: number[] = [];
    let sumSqV = 0;
    let sumV = 0;
    let maxV = -Infinity;
    let minV = Infinity;

    let sumSqI = 0;
    let maxI = -Infinity;
    let minI = Infinity;

    const count = Math.min(samples.length, 600);
    const startIdx = samples.length - count;

    for (let i = startIdx; i < samples.length; i++) {
      const s = samples[i];
      const v = (s[vKey] as number) ?? (s.v0 as number) ?? (s.v as number) ?? 0;
      const iVal = (s[iKey] as number) ?? (s.i0 as number) ?? 0;

      vValues.push(v);
      sumV += v;
      sumSqV += v * v;
      if (v > maxV) maxV = v;
      if (v < minV) minV = v;

      iValues.push(iVal);
      sumSqI += iVal * iVal;
      if (iVal > maxI) maxI = iVal;
      if (iVal < minI) minI = iVal;
    }

    const latestV = vValues[vValues.length - 1] ?? 0;
    const latestI = iValues[iValues.length - 1] ?? 0;
    const avgV = sumV / vValues.length;
    const rmsV = Math.sqrt(sumSqV / vValues.length);
    const rmsI = Math.sqrt(sumSqI / iValues.length);
    const vpp = maxV - minV;

    // Intelligent frequency estimation using midpoint crossing
    let crossings = 0;
    const mid = (maxV + minV) / 2;
    for (let i = 1; i < vValues.length; i++) {
      if ((vValues[i - 1] < mid && vValues[i] >= mid) || (vValues[i - 1] > mid && vValues[i] <= mid)) {
        crossings++;
      }
    }
    const tSpan = (samples[samples.length - 1].time - samples[startIdx].time) || 0.001;
    const freq = crossings > 1 && vpp > 0.05 ? (crossings / 2) / tSpan : 0;

    return {
      vpp: isFinite(vpp) ? vpp : 0,
      vrms: isFinite(rmsV) ? rmsV : 0,
      vmax: isFinite(maxV) ? maxV : 0,
      vmin: isFinite(minV) ? minV : 0,
      vavg: isFinite(avgV) ? avgV : 0,
      freq: isFinite(freq) ? freq : 0,
      latest: isFinite(latestV) ? latestV : 0,
      imax: isFinite(maxI) ? maxI : 0,
      imin: isFinite(minI) ? minI : 0,
      irms: isFinite(rmsI) ? rmsI : 0,
      ilatest: isFinite(latestI) ? latestI : 0,
    };
  }, [samples, activeChannelIndex]);

  // Auto-setup function (AUTOSET)
  const handleAutoSet = () => {
    if (samples.length < 5) return;

    if (measurements.vpp > 0.05) {
      const targetVdiv = measurements.vpp / 4;
      let bestVdiv = VOLTS_PER_DIV_OPTIONS[0].val;
      let minDiff = Math.abs(bestVdiv - targetVdiv);
      for (const opt of VOLTS_PER_DIV_OPTIONS) {
        const diff = Math.abs(opt.val - targetVdiv);
        if (diff < minDiff) {
          minDiff = diff;
          bestVdiv = opt.val;
        }
      }
      onVoltsPerDivChange(bestVdiv);
      onOffsetYChange(0);
    }

    if (measurements.freq > 0.1) {
      const period = 1 / measurements.freq;
      const targetTimebase = (period * 2) / 10;
      let bestTb = TIMEBASE_OPTIONS[0].val;
      let minDiff = Math.abs(bestTb - targetTimebase);
      for (const opt of TIMEBASE_OPTIONS) {
        const diff = Math.abs(opt.val - targetTimebase);
        if (diff < minDiff) {
          minDiff = diff;
          bestTb = opt.val;
        }
      }
      onTimebaseChange(bestTb);
    }
  };

  // Main Canvas Rendering Loop (VoltSim Aesthetics)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const container = canvasContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      if (width <= 0 || height <= 0) return;

      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Dark oscilloscope CRT background
      ctx.fillStyle = '#060a10';
      ctx.fillRect(0, 0, width, height);

      // Left gutter for scale values
      const leftMargin = 38;
      const gridWidth = width - leftMargin;

      // Draw Grid (10 horizontal divisions, 8 vertical divisions)
      const numDivsX = 10;
      const numDivsY = 8;
      const dx = gridWidth / numDivsX;
      const dy = height / numDivsY;

      // Subtle grid lines
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(26, 46, 74, 0.45)';

      ctx.beginPath();
      for (let i = 0; i <= numDivsX; i++) {
        const x = leftMargin + i * dx;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let j = 0; j <= numDivsY; j++) {
        const y = j * dy;
        ctx.moveTo(leftMargin, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Major axes with tick marks
      const midX = leftMargin + gridWidth / 2;
      const midY = height / 2;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(midX, 0);
      ctx.lineTo(midX, height);
      ctx.moveTo(leftMargin, midY);
      ctx.lineTo(width, midY);
      ctx.stroke();

      // Sub-division ticks along center axes
      const subTicks = 5;
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath();
      for (let i = 0; i < numDivsX; i++) {
        for (let s = 1; s < subTicks; s++) {
          const x = leftMargin + i * dx + (s * dx) / subTicks;
          ctx.moveTo(x, midY - 2.5);
          ctx.lineTo(x, midY + 2.5);
        }
      }
      for (let j = 0; j < numDivsY; j++) {
        for (let s = 1; s < subTicks; s++) {
          const y = j * dy + (s * dy) / subTicks;
          ctx.moveTo(midX - 2.5, y);
          ctx.lineTo(midX + 2.5, y);
        }
      }
      ctx.stroke();

      // VoltSim-Style Left Scale Numbers
      ctx.font = '9px monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let j = 0; j <= numDivsY; j++) {
        const y = j * dy;
        const divOffsetFromCenter = (numDivsY / 2 - j);
        const vVal = divOffsetFromCenter * voltsPerDiv;
        ctx.fillStyle = j === numDivsY / 2 ? '#94a3b8' : '#475569';
        const label = vVal === 0 ? '0' : formatVoltage(vVal);
        ctx.fillText(label, leftMargin - 4, y);
      }

      // Calculate time window for rendering
      const totalTimeSpan = timebase * numDivsX;
      const N = samples.length;

      if (probes.length > 0 && N >= 2) {
        const tEarliest = samples[0].time;
        const tLatest = samples[N - 1].time;
        const availableSpan = tLatest - tEarliest;
        let tStart = Math.max(tEarliest, tLatest - totalTimeSpan);

        // Hardware-Style Intelligent Edge Triggering:
        // Lock tStart <= tLatest - totalTimeSpan so the full 10-division window is always populated and completely stable
        if (N > 15 && availableSpan >= totalTimeSpan) {
          const isCurrentTrig = !showVoltage && showCurrent;
          const trigKey = isCurrentTrig
            ? (`i${activeChannelIndex}` as keyof ScopeSample)
            : (`v${activeChannelIndex}` as keyof ScopeSample);

          const trigVpp = isCurrentTrig
            ? measurements.imax - measurements.imin
            : measurements.vpp;
          const trigMid = isCurrentTrig
            ? (measurements.imax + measurements.imin) / 2
            : (measurements.vmax + measurements.vmin) / 2;

          // Only attempt periodic edge trigger if there is meaningful AC swing
          if (trigVpp > (isCurrentTrig ? 0.0005 : 0.05)) {
            const effectiveTrigLevel = trigMid;

            const maxTrigTime = tLatest - totalTimeSpan;
            const minTrigTime = Math.max(tEarliest, tLatest - 3.0 * totalTimeSpan);

            let endSearchIdx = N - 1;
            while (endSearchIdx > 1 && samples[endSearchIdx].time > maxTrigTime) {
              endSearchIdx--;
            }

            let foundTrigTime: number | null = null;
            for (let i = endSearchIdx; i >= 1; i--) {
              if (samples[i].time < minTrigTime) break;
              const prevS = samples[i - 1];
              const currS = samples[i];
              const valPrev =
                (prevS[trigKey] as number) ??
                (isCurrentTrig ? prevS.i0 ?? 0 : prevS.v0 ?? prevS.v ?? 0);
              const valCurr =
                (currS[trigKey] as number) ??
                (isCurrentTrig ? currS.i0 ?? 0 : currS.v0 ?? currS.v ?? 0);

              const isEdge =
                triggerEdge === 'rising'
                  ? valPrev < effectiveTrigLevel && valCurr >= effectiveTrigLevel
                  : valPrev > effectiveTrigLevel && valCurr <= effectiveTrigLevel;

              if (isEdge) {
                // Linear sub-sample interpolation eliminates horizontal phase jitter
                const dv = valCurr - valPrev;
                const frac = Math.abs(dv) > 1e-12 ? (effectiveTrigLevel - valPrev) / dv : 0;
                foundTrigTime =
                  prevS.time + Math.max(0, Math.min(1, frac)) * (currS.time - prevS.time);
                break;
              }
            }

            if (foundTrigTime !== null) {
              tStart = foundTrigTime;
            }
          }
        }

        const voltsPerPixel = voltsPerDiv / dy;
        const currentScalePerPixel = (voltsPerDiv * 0.01) / dy; // 10mA equivalent per Volt div

        // Helper for silky-smooth anti-aliased curve rendering inside graticule bounds
        const drawSmoothTrace = (
          pts: { x: number; y: number }[],
          color: string,
          lineWidth: number,
          dashed: boolean
        ) => {
          if (pts.length < 2) return;
          ctx.save();
          ctx.beginPath();
          ctx.rect(leftMargin, 0, gridWidth, height);
          ctx.clip();

          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.shadowColor = color;
          ctx.shadowBlur = lineWidth > 2 ? 5 : 3;
          ctx.setLineDash(dashed ? [4, 3] : []);

          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          if (pts.length === 2) {
            ctx.lineTo(pts[1].x, pts[1].y);
          } else {
            for (let k = 1; k < pts.length - 1; k++) {
              const xc = (pts[k].x + pts[k + 1].x) * 0.5;
              const yc = (pts[k].y + pts[k + 1].y) * 0.5;
              ctx.quadraticCurveTo(pts[k].x, pts[k].y, xc, yc);
            }
            ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
          }
          ctx.stroke();
          ctx.restore();

          // Terminal cursor dot on right edge
          const lastPt = pts[pts.length - 1];
          const edgeX = Math.max(leftMargin, Math.min(width - 4, lastPt.x));
          const edgeY = Math.max(3, Math.min(height - 3, lastPt.y));
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(edgeX, edgeY, lineWidth > 2 ? 3.5 : 3, 0, Math.PI * 2);
          ctx.fill();
        };

        const channelsToRender = probes;

        const isMultiProbe = channelsToRender.length > 1;
        const tEndWindow = tStart + totalTimeSpan;

        // Find first index slightly before tStart for seamless left-edge entry
        let loopStartIdx = 0;
        for (let i = 0; i < N; i++) {
          if (samples[i].time >= tStart) {
            loopStartIdx = Math.max(0, i - 1);
            break;
          }
        }

        channelsToRender.forEach((probe, pIdx) => {
          const chIdx = probe.channelIndex ?? pIdx;
          const color =
            probe.color || CHANNEL_DEFAULT_COLORS[chIdx % CHANNEL_DEFAULT_COLORS.length];
          const vKey = `v${chIdx}` as keyof ScopeSample;
          const iKey = `i${chIdx}` as keyof ScopeSample;

          // 1. Render Voltage Trace
          if (showVoltage) {
            const pts: { x: number; y: number }[] = [];
            for (let i = loopStartIdx; i < N; i++) {
              const s = samples[i];
              const rawV = (s[vKey] as number) ?? (chIdx === 0 ? s.v0 ?? s.v ?? 0 : 0);
              const v = coupling === 'ac' ? rawV - (measurements.vavg || 0) : rawV;

              const dt = s.time - tStart;
              const screenX = leftMargin + (dt / totalTimeSpan) * gridWidth;
              const screenY = midY - v / voltsPerPixel - offsetY * dy;
              const clampedY = Math.max(2, Math.min(height - 2, screenY));
              pts.push({ x: screenX, y: clampedY });

              if (s.time > tEndWindow) break;
            }
            drawSmoothTrace(pts, color, chIdx === activeChannelIndex ? 2.4 : 1.8, false);
          }

          // 2. Render Current Trace
          if (showCurrent) {
            const isBothSingle = !isMultiProbe && showVoltage;
            const currentColor = isBothSingle ? '#fbbf24' : color;
            const pts: { x: number; y: number }[] = [];

            for (let i = loopStartIdx; i < N; i++) {
              const s = samples[i];
              const rawI = (s[iKey] as number) ?? 0;
              const dt = s.time - tStart;
              const screenX = leftMargin + (dt / totalTimeSpan) * gridWidth;
              const screenY = midY - rawI / currentScalePerPixel - offsetY * dy;
              const clampedY = Math.max(2, Math.min(height - 2, screenY));
              pts.push({ x: screenX, y: clampedY });

              if (s.time > tEndWindow) break;
            }
            drawSmoothTrace(pts, currentColor, 1.9, isBothSingle);
          }
        });
      } else {
        // Prompt if no probes selected or awaiting samples
        ctx.fillStyle = 'rgba(56, 189, 248, 0.75)';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          probes.length === 0 ? 'No Channels Selected' : 'Oscilloscope Measuring Signal',
          midX,
          midY - 8
        );
        ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
        ctx.font = '11px sans-serif';
        ctx.fillText('Select any component or wire to inspect its voltage & current', midX, midY + 12);
      }

      // VoltSim bottom-right timebase badge: e.g. "2 ms/div"
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      const tbText = `${timebase >= 1 ? `${timebase}s` : timebase >= 0.001 ? `${timebase * 1000} ms` : `${timebase * 1e6} µs`}/div`;
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'right';
      const textMetrics = ctx.measureText(tbText);
      const badgeW = textMetrics.width + 12;
      const badgeH = 18;
      const badgeX = width - badgeW - 6;
      const badgeY = height - badgeH - 6;

      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.8)';
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(tbText, width - 12, height - 13);

      ctx.restore();
    };

    render();
    const ro = typeof ResizeObserver !== 'undefined' && canvasContainerRef.current
      ? new ResizeObserver(() => render())
      : null;
    if (ro && canvasContainerRef.current) {
      ro.observe(canvasContainerRef.current);
    }
    return () => {
      ro?.disconnect();
    };
  }, [
    samples,
    probes,
    activeChannelIndex,
    showVoltage,
    showCurrent,
    timebase,
    voltsPerDiv,
    offsetY,
    coupling,
    triggerEdge,
    measurements,
  ]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`border-t border-[#27272a] bg-[#18181b] flex flex-col transition-[height] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] select-none z-30 shrink-0 ${
            isExpanded ? 'h-[400px] md:h-[460px]' : 'h-[285px] md:h-[310px]'
          }`}
        >
          {/* Top Header Controls Bar */}
          <div className="h-9 px-3 md:px-4 bg-[#18181b] border-b border-[#27272a] flex items-center justify-between text-xs text-[#e4e4e7] shrink-0 gap-2 overflow-hidden">
            {/* Left: Scope title and V / I segmented switch */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 font-display font-semibold text-[#fafafa]">
                <Activity className="w-3.5 h-3.5 text-[#f97316] shrink-0" />
                <span className="text-xs tracking-tight hidden sm:inline">
                  Oscilloscope
                </span>
              </div>

              <div className="h-3.5 w-px bg-[#27272a]" />

              {/* V and I Toggles (Borderless Segmented Well) */}
              <div className="flex items-center bg-[#111113] p-0.5 rounded text-[11px] font-mono font-semibold shrink-0">
                <button
                  onClick={onToggleVoltage}
                  className={`px-2.5 py-0.5 rounded active:scale-[0.96] transition-all cursor-pointer ${
                    showVoltage
                      ? 'bg-[#fafafa] text-[#111113]'
                      : 'text-[#71717a] hover:text-white'
                  }`}
                  title={probes.length > 1 ? 'Show Voltage across all probed channels' : 'Toggle Voltage (V)'}
                >
                  V
                </button>
                <button
                  onClick={onToggleCurrent}
                  className={`px-2.5 py-0.5 rounded active:scale-[0.96] transition-all cursor-pointer ${
                    showCurrent
                      ? 'bg-[#f97316] text-[#09090b]'
                      : 'text-[#71717a] hover:text-white'
                  }`}
                  title={probes.length > 1 ? 'Show Current across all probed channels' : 'Toggle Current (I)'}
                >
                  I
                </button>
              </div>
            </div>

            {/* Right Header Utility Actions (Zero Button Borders) */}
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={onTogglePause}
                className={`px-2 py-1 rounded flex items-center gap-1 font-medium text-[11px] active:scale-[0.96] transition-all cursor-pointer shrink-0 ${
                  isPaused
                    ? 'bg-[#f97316] text-[#09090b] font-semibold'
                    : 'bg-[#27272a] hover:bg-[#323238] text-[#fafafa]'
                }`}
                title={isPaused ? 'Resume trace' : 'Hold trace'}
              >
                {isPaused ? <Play className="w-2.5 h-2.5 fill-current" /> : <Pause className="w-2.5 h-2.5 fill-current text-[#f97316]" />}
                <span>{isPaused ? 'Hold' : 'Run'}</span>
              </button>

              <button
                onClick={onClearSamples}
                title="Clear waveform buffer"
                className="p-1.5 rounded hover:bg-white/[0.08] text-[#a1a1aa] hover:text-white active:scale-[0.96] transition-all cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>

              <button
                onClick={handleAutoSet}
                title="Auto-scale volts and timebase to center waveform"
                className="px-2 py-1 rounded bg-[#27272a] hover:bg-[#323238] text-[#fafafa] text-[10px] font-mono font-semibold flex items-center active:scale-[0.96] transition-all cursor-pointer"
              >
                <span>Auto</span>
              </button>

              <button
                onClick={() => setShowControlsDrawer(!showControlsDrawer)}
                title="Adjust Timebase & Scale"
                className={`p-1.5 rounded flex items-center justify-center active:scale-[0.96] transition-all cursor-pointer ${
                  showControlsDrawer
                    ? 'bg-[#fafafa] text-[#111113]'
                    : 'hover:bg-white/[0.08] text-[#a1a1aa] hover:text-white'
                }`}
              >
                <Sliders className="w-3 h-3" />
              </button>

              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Collapse size' : 'Expand size'}
                className="p-1.5 rounded hover:bg-white/[0.08] text-[#a1a1aa] hover:text-white active:scale-[0.96] transition-all cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>

              {onClose && (
                <button
                  onClick={onClose}
                  title="Close Oscilloscope"
                  className="p-1.5 rounded hover:bg-[#f87171]/15 text-[#a1a1aa] hover:text-[#f87171] active:scale-[0.96] transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Dedicated Channel Probes Bar */}
          <div className="h-8 px-3 md:px-4 bg-[#141417] border-b border-[#27272a] flex items-center justify-between text-xs text-[#d4d4d8] shrink-0 gap-2 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-mono text-[#71717a] shrink-0 tabular-nums">
                Channels {probes.length}/3
              </span>
              {probes.length === 0 ? (
                <span className="text-[11px] text-[#52525b]">
                  Select any component or wire on canvas to trace
                </span>
              ) : (
                probes.map((probe, idx) => {
                  const isActive = idx === activeChannelIndex;
                  return (
                    <div
                      key={probe.id + idx}
                      onClick={() => onSelectChannel(idx)}
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono transition-colors cursor-pointer shrink-0 ${
                        isActive
                          ? 'bg-[#27272a] text-[#fafafa]'
                          : 'text-[#a1a1aa] hover:text-[#fafafa] hover:bg-white/[0.05]'
                      }`}
                    >
                      <span
                        className="w-1.5 h-3 rounded-[1px] shrink-0"
                        style={{ backgroundColor: probe.color }}
                      />
                      <span className="text-[10px] text-[#71717a]">CH{idx + 1}</span>
                      <span className="truncate max-w-[100px] sm:max-w-[160px] font-medium">
                        {probe.name}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveProbe(idx);
                        }}
                        title={`Remove ${probe.name} from Scope`}
                        className="hover:text-[#f87171] p-0.5 rounded text-[#71717a] transition-colors ml-0.5 cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <span className="text-[10px] text-[#52525b] hidden md:inline shrink-0 font-mono">
              Click component to probe (max 3)
            </span>
          </div>

          {/* Main Scope Body: CRT Display + Telemetry Readout Bar */}
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 relative bg-[#09090b] flex flex-col overflow-hidden">
              <div
                ref={canvasContainerRef}
                className="flex-1 relative overflow-hidden"
              >
                <canvas ref={canvasRef} className="w-full h-full block" />
              </div>

              {/* Unified Benchtop Telemetry Bar */}
              <div className="h-8 flex items-center justify-between text-[10px] sm:text-[11px] font-mono bg-[#141417] border-t border-[#27272a] text-[#d4d4d8] overflow-x-auto no-scrollbar shrink-0">
                <div className="flex items-center divide-x divide-[#27272a] h-full shrink-0">
                  <div className="flex items-center gap-1.5 px-3 h-full">
                    <span
                      className="w-1.5 h-3 rounded-[1px] shrink-0"
                      style={{ backgroundColor: probes.length > 0 ? activeColor : '#52525b' }}
                    />
                    <span
                      className="font-semibold truncate max-w-[110px]"
                      style={{ color: probes.length > 0 ? activeColor : '#71717a' }}
                    >
                      {activeProbe?.name || 'No Probe'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 h-full">
                    <span className="text-[#71717a] font-sans text-[10px]">Max</span>
                    <span className="font-semibold text-[#fafafa] tabular-nums">
                      {probes.length === 0
                        ? '--'
                        : showCurrent && !showVoltage
                        ? formatCurrent(measurements.imax)
                        : formatVoltage(measurements.vmax)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 h-full">
                    <span className="text-[#71717a] font-sans text-[10px]">Min</span>
                    <span className="font-semibold text-[#fafafa] tabular-nums">
                      {probes.length === 0
                        ? '--'
                        : showCurrent && !showVoltage
                        ? formatCurrent(measurements.imin)
                        : formatVoltage(measurements.vmin)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 h-full">
                    <span className="text-[#71717a] font-sans text-[10px]">Freq</span>
                    <span className="font-semibold text-[#fafafa] tabular-nums">
                      {probes.length > 0 && measurements.freq > 0
                        ? `${measurements.freq.toFixed(1)} Hz`
                        : '--'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 h-full">
                    <span className="text-[#71717a] font-sans text-[10px]">RMS</span>
                    <span className="font-semibold text-[#f97316] tabular-nums">
                      {probes.length === 0
                        ? '--'
                        : showCurrent && !showVoltage
                        ? formatCurrent(measurements.irms)
                        : formatVoltage(measurements.vrms)}
                    </span>
                  </div>
                </div>

                {/* Quick Timebase / Volts readout */}
                <div className="px-3 text-[10px] text-[#71717a] shrink-0 tabular-nums border-l border-[#27272a] h-full flex items-center gap-1.5">
                  <span>{voltsPerDiv >= 1 ? `${voltsPerDiv}V` : `${voltsPerDiv * 1000}mV`}/div</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {timebase >= 1
                      ? `${timebase}s`
                      : timebase >= 0.001
                      ? `${timebase * 1000}ms`
                      : `${timebase * 1e6}µs`}
                    /div
                  </span>
                </div>
              </div>
            </div>

            {/* Animated Slide-out Instrument Controls Drawer */}
            <AnimatePresence>
              {showControlsDrawer && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="w-64 md:w-72 border-l border-[#27272a] bg-[#18181b] flex flex-col text-xs text-[#d4d4d8] overflow-hidden shrink-0"
                >
                  {/* Control Tabs */}
                  <div className="flex border-b border-[#27272a] bg-[#141417] shrink-0">
                    {(
                      [
                        { id: 'signal', label: 'Volts' },
                        { id: 'timebase', label: 'Time' },
                        { id: 'trigger', label: 'Trigger' },
                      ] as const
                    ).map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`relative flex-1 py-2 text-[11px] font-semibold text-center transition-colors cursor-pointer ${
                            isActive
                              ? 'text-[#fafafa]'
                              : 'text-[#71717a] hover:text-[#d4d4d8]'
                          }`}
                        >
                          {tab.label}
                          {isActive && (
                            <motion.div
                              layoutId="scope-drawer-tab"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute left-2 right-2 bottom-0 h-[2px] bg-[#f97316]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5">
                    {activeTab === 'signal' && (
                      <div className="space-y-3.5">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-[#a1a1aa]">Volts / Div</span>
                            <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                              {voltsPerDiv >= 1 ? `${voltsPerDiv}V` : `${voltsPerDiv * 1000}mV`} / div
                            </span>
                          </div>
                          <select
                            value={voltsPerDiv}
                            onChange={(e) => onVoltsPerDivChange(parseFloat(e.target.value))}
                            className="w-full bg-[#111113] rounded px-2.5 py-1.5 text-xs text-[#fafafa] focus:outline-none font-mono cursor-pointer"
                          >
                            {VOLTS_PER_DIV_OPTIONS.map((opt) => (
                              <option key={opt.val} value={opt.val}>
                                {opt.label} / div
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-[#a1a1aa]">Vertical Offset</span>
                            <span className="font-mono text-[#fafafa] tabular-nums">
                              {offsetY.toFixed(1)} div
                            </span>
                          </div>
                          <input
                            type="range"
                            min="-4"
                            max="4"
                            step="0.2"
                            value={offsetY}
                            onChange={(e) => onOffsetYChange(parseFloat(e.target.value))}
                            className="w-full h-5"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[#a1a1aa] text-[11px] block">Coupling</span>
                          <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#111113] rounded-md">
                            {(['dc', 'ac'] as const).map((coup) => (
                              <button
                                key={coup}
                                onClick={() => onCouplingChange(coup)}
                                className={`py-1 rounded font-mono font-semibold text-xs uppercase transition-colors cursor-pointer ${
                                  coupling === coup
                                    ? 'bg-[#fafafa] text-[#111113]'
                                    : 'text-[#71717a] hover:text-white'
                                }`}
                              >
                                {coup}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'timebase' && (
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-[11px]">
                            <span className="text-[#a1a1aa]">Time / Div</span>
                            <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                              {timebase >= 1
                                ? `${timebase}s`
                                : timebase >= 0.001
                                ? `${timebase * 1000}ms`
                                : `${timebase * 1e6}µs`}
                              /div
                            </span>
                          </div>
                          <select
                            value={timebase}
                            onChange={(e) => onTimebaseChange(parseFloat(e.target.value))}
                            className="w-full bg-[#111113] rounded px-2.5 py-1.5 text-xs text-[#fafafa] focus:outline-none font-mono cursor-pointer"
                          >
                            {TIMEBASE_OPTIONS.map((opt) => (
                              <option key={opt.val} value={opt.val}>
                                {opt.label} / div
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {activeTab === 'trigger' && (
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <span className="text-[#a1a1aa] text-[11px] block">Slope Edge</span>
                          <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#111113] rounded-md">
                            <button
                              onClick={() => setTriggerEdge('rising')}
                              className={`py-1 rounded font-semibold text-xs transition-colors cursor-pointer ${
                                triggerEdge === 'rising'
                                  ? 'bg-[#fafafa] text-[#111113]'
                                  : 'text-[#71717a] hover:text-white'
                              }`}
                            >
                              ▲ Rising
                            </button>
                            <button
                              onClick={() => setTriggerEdge('falling')}
                              className={`py-1 rounded font-semibold text-xs transition-colors cursor-pointer ${
                                triggerEdge === 'falling'
                                  ? 'bg-[#fafafa] text-[#111113]'
                                  : 'text-[#71717a] hover:text-white'
                              }`}
                            >
                              ▼ Falling
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
