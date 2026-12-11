/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ShieldAlert,
  X,
} from 'lucide-react';
import { CircuitComponent, Wire } from '../types/circuit';
import { formatVoltage, formatCurrent, formatResistance } from './SchematicSymbols';

interface PropertyInspectorProps {
  selectedComponent: CircuitComponent | null;
  selectedWire: Wire | null;
  onUpdateComponentParams: (id: string, params: Partial<CircuitComponent['params']>) => void;
  onRotateComponent: (id: string) => void;
  onDuplicateComponent: (comp: CircuitComponent) => void;
  onDeleteSelected: () => void;
  onClose: () => void;
  isMobileOpen?: boolean;
  onOpenScope?: () => void;
}

export const PropertyInspector: React.FC<PropertyInspectorProps> = ({
  selectedComponent,
  selectedWire,
  onUpdateComponentParams,
  onClose,
  isMobileOpen = false,
  onOpenScope,
}) => {
  const isVisible = Boolean(selectedComponent || selectedWire);

  const inputCls =
    'w-full bg-[#111113] rounded px-2.5 py-1.5 pr-9 text-xs font-mono text-[#fafafa] placeholder-[#52525b] focus:outline-none transition-colors';

  const bodyContent = isVisible ? (
    <div className="flex flex-col h-full bg-[#18181b] text-xs text-[#d4d4d8] select-none">
      {/* Mobile Grab Handle */}
      <div className="w-10 h-1 bg-[#3f3f46] rounded-full mx-auto mt-2.5 mb-1 md:hidden" />

      {/* Header */}
      <div className="px-4 py-3 border-b border-[#27272a] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <div className="font-display font-semibold text-[13px] text-[#fafafa] truncate">
            {selectedComponent ? selectedComponent.name : 'Wire Segment'}
          </div>
          <div className="text-[11px] text-[#71717a]">
            {selectedComponent
              ? `${selectedComponent.pins.length} ${selectedComponent.pins.length === 1 ? 'terminal' : 'terminals'}`
              : 'Circuit node connection'}
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[#71717a] hover:text-white p-1.5 rounded hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
          aria-label="Close inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#27272a]">
        {/* Component Live Telemetry Readings (Flat Architectural Strip) */}
        {selectedComponent && selectedComponent.state && (
          <div className="px-4 py-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[#71717a] text-[11px] block mb-0.5">Voltage Drop</span>
                <span className="font-mono text-[#fafafa] font-semibold text-base tabular-nums">
                  {formatVoltage(selectedComponent.state.voltageDrop ?? 0)}
                </span>
              </div>
              <div>
                <span className="text-[#71717a] text-[11px] block mb-0.5">Current</span>
                <span className="font-mono text-[#f97316] font-semibold text-base tabular-nums">
                  {formatCurrent(selectedComponent.state.current ?? 0)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-[#71717a]">Power Dissipated</span>
              <span className="font-mono text-[#e4e4e7] font-medium tabular-nums">
                {((selectedComponent.state.power ?? 0) * 1000).toFixed(2)} mW
              </span>
            </div>

            {selectedComponent.type === 'led' && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#71717a]">Emission</span>
                {selectedComponent.state.isBlown ? (
                  <span className="text-[#f87171] font-semibold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Overcurrent Blown
                  </span>
                ) : (
                  <span className="font-mono text-[#4ade80] font-medium tabular-nums">
                    {Math.round((selectedComponent.state.brightness ?? 0) * 100)}% Glow
                  </span>
                )}
              </div>
            )}

            {selectedComponent.type === 'transformer' && (
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-[#71717a] text-[11px] block">Secondary V</span>
                  <span className="font-mono text-[#f4f4f5] font-semibold tabular-nums">
                    {formatVoltage(selectedComponent.state.secondaryVoltage ?? 0)}
                  </span>
                </div>
                <div>
                  <span className="text-[#71717a] text-[11px] block">Secondary I</span>
                  <span className="font-mono text-[#f97316] font-semibold tabular-nums">
                    {formatCurrent(selectedComponent.state.secondaryCurrent ?? 0)}
                  </span>
                </div>
              </div>
            )}

            {selectedComponent.type === 'relay' && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#71717a]">Contact State</span>
                <span
                  className={`font-mono font-semibold ${
                    selectedComponent.state.energized ? 'text-[#4ade80]' : 'text-[#fbbf24]'
                  }`}
                >
                  {selectedComponent.state.energized ? 'ENERGIZED (COM → NO)' : 'IDLE (COM → NC)'}
                </span>
              </div>
            )}

            {selectedComponent.type === 'ohmmeter' && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#71717a] font-sans">Measured R</span>
                {(() => {
                  const mr = selectedComponent.state.measuredResistance;
                  if (mr !== undefined && Number.isNaN(mr)) {
                    return <span className="text-[#f87171] font-semibold">LIVE! (External V)</span>;
                  }
                  if (mr === undefined || !Number.isFinite(mr) || mr > 1e8) {
                    return <span className="text-[#fbbf24] font-semibold">OL (Open Loop)</span>;
                  }
                  return <span className="text-[#4ade80] font-semibold">{formatResistance(mr)}</span>;
                })()}
              </div>
            )}

            {selectedComponent.type === 'incandescent_bulb' && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#71717a]">Filament Glow</span>
                {selectedComponent.state.isBlown ? (
                  <span className="text-[#f87171] font-semibold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Filament Blown
                  </span>
                ) : (
                  <span className="text-[#fbbf24] font-mono font-semibold tabular-nums">
                    {Math.round((selectedComponent.state.brightness ?? 0) * 100)}%
                  </span>
                )}
              </div>
            )}

            {(selectedComponent.type === 'dc_motor' || selectedComponent.type === 'ac_motor') && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#71717a] font-sans">Shaft Speed</span>
                <span className="text-[#fafafa] font-semibold tabular-nums">
                  {Math.round(selectedComponent.state.rpm ?? 0)} RPM
                </span>
              </div>
            )}

            {selectedComponent.type === 'timer_555' && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#71717a] font-sans">Output (Q)</span>
                <span
                  className={`font-semibold ${
                    selectedComponent.state.logicOutput ? 'text-[#4ade80]' : 'text-[#71717a]'
                  }`}
                >
                  {selectedComponent.state.logicOutput ? 'HIGH (1)' : 'LOW (0)'}
                </span>
              </div>
            )}

            {(selectedComponent.type === 'adc' || selectedComponent.type === 'dac') && (() => {
              const res = selectedComponent.params.resolution ?? 4;
              const val = selectedComponent.state?.digitalValue ?? 0;
              return (
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <span className="text-[#71717a] font-sans shrink-0">Digital Word</span>
                  <span className="text-[#fafafa] font-semibold text-right truncate tabular-nums" title={val.toString(2).padStart(res, '0')}>
                    {val.toString(2).padStart(res, '0')} ({val})
                  </span>
                </div>
              );
            })()}

            {selectedComponent.type.startsWith('gate_') && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#71717a] font-sans">Logic Output (Y)</span>
                <span
                  className={`font-semibold ${
                    selectedComponent.state.logicOutput ? 'text-[#4ade80]' : 'text-[#71717a]'
                  }`}
                >
                  {selectedComponent.state.logicOutput ? 'HIGH (1)' : 'LOW (0)'}
                </span>
              </div>
            )}

            {selectedComponent.type === 'seven_segment' && (
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-[#71717a] font-sans">Lit Segments</span>
                <span className="text-[#fafafa] font-semibold">
                  {(() => {
                    const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'];
                    const segs = selectedComponent.state.segments || [];
                    const lit = names.filter((_, idx) => (segs[idx] ?? 0) > 0.15);
                    return lit.length > 0 ? lit.join(', ') : 'None';
                  })()}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Wire Live Telemetry */}
        {selectedWire && (
          <div className="px-4 py-3.5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[#71717a] text-[11px] block mb-0.5">Potential</span>
                <span className="font-mono text-[#fafafa] font-semibold text-base tabular-nums">
                  {formatVoltage(selectedWire.voltage ?? 0)}
                </span>
              </div>
              <div>
                <span className="text-[#71717a] text-[11px] block mb-0.5">Branch Current</span>
                <span className="font-mono text-[#f97316] font-semibold text-base tabular-nums">
                  {formatCurrent(selectedWire.current ?? 0)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Scope Trigger Action */}
        {onOpenScope && (
          <div className="px-4 py-3">
            <button
              onClick={onOpenScope}
              className="w-full py-2 px-3 rounded bg-[#222227] hover:bg-[#2c2c33] active:scale-[0.98] text-[#fafafa] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-all"
              title="Open Oscilloscope to view waveform across this component's terminals"
            >
              <Activity className="w-3.5 h-3.5 text-[#f97316]" />
              <span>Inspect Waveform</span>
            </button>
          </div>
        )}

        {/* Editable Parameters (Zero nested boxes, clean hairline rows) */}
        {selectedComponent && (
          <>
            {/* Resistance Editor */}
            {selectedComponent.params.resistance !== undefined && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Resistance</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.resistance >= 1e6
                      ? `${(selectedComponent.params.resistance / 1e6).toFixed(2)} MΩ`
                      : selectedComponent.params.resistance >= 1e3
                      ? `${(selectedComponent.params.resistance / 1e3).toFixed(2)} kΩ`
                      : `${selectedComponent.params.resistance} Ω`}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0.1"
                    value={selectedComponent.params.resistance}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { resistance: val });
                      }
                    }}
                    className={inputCls}
                    placeholder="e.g. 1000"
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Ω</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100000"
                  step="10"
                  value={Math.min(selectedComponent.params.resistance, 100000)}
                  onChange={(e) =>
                    onUpdateComponentParams(selectedComponent.id, {
                      resistance: parseFloat(e.target.value),
                    })
                  }
                  className="w-full h-5"
                />
                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                  {[100, 330, 1000, 4700, 10000, 100000].map((rVal) => {
                    const active = Math.abs(selectedComponent.params.resistance! - rVal) < 0.01;
                    return (
                      <button
                        key={rVal}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, { resistance: rVal })
                        }
                        className={`px-2 py-1 rounded text-[10px] font-mono shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {rVal >= 1000 ? `${rVal / 1000}k` : `${rVal}Ω`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Capacitance Editor */}
            {selectedComponent.params.capacitance !== undefined && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Capacitance</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.capacitance >= 1e-3
                      ? `${(selectedComponent.params.capacitance * 1e3).toFixed(1)} mF`
                      : selectedComponent.params.capacitance >= 1e-6
                      ? `${(selectedComponent.params.capacitance * 1e6).toFixed(1)} µF`
                      : `${(selectedComponent.params.capacitance * 1e9).toFixed(1)} nF`}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0.001"
                    value={((selectedComponent.params.capacitance ?? 1e-5) * 1e6).toFixed(2)}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { capacitance: val * 1e-6 });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">µF</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: '100nF', val: 1e-7 },
                    { label: '1µF', val: 1e-6 },
                    { label: '10µF', val: 1e-5 },
                    { label: '47µF', val: 4.7e-5 },
                    { label: '100µF', val: 1e-4 },
                    { label: '470µF', val: 4.7e-4 },
                    { label: '1mF', val: 1e-3 },
                    { label: '10mF', val: 1e-2 },
                  ].map((cPreset) => {
                    const active = Math.abs((selectedComponent.params.capacitance || 0) - cPreset.val) < 1e-8;
                    return (
                      <button
                        key={cPreset.label}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, {
                            capacitance: cPreset.val,
                          })
                        }
                        className={`px-1 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {cPreset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Inductance Editor */}
            {selectedComponent.params.inductance !== undefined && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Inductance</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.inductance >= 1
                      ? `${selectedComponent.params.inductance} H`
                      : selectedComponent.params.inductance >= 1e-3
                      ? `${(selectedComponent.params.inductance * 1e3).toFixed(1)} mH`
                      : `${(selectedComponent.params.inductance * 1e6).toFixed(1)} µH`}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min="0.001"
                    value={((selectedComponent.params.inductance ?? 1e-2) * 1e3).toFixed(2)}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { inductance: val * 1e-3 });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">mH</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: '100µH', val: 1e-4 },
                    { label: '1mH', val: 1e-3 },
                    { label: '10mH', val: 1e-2 },
                    { label: '100mH', val: 1e-1 },
                  ].map((lPreset) => {
                    const active = Math.abs((selectedComponent.params.inductance || 0) - lPreset.val) < 1e-6;
                    return (
                      <button
                        key={lPreset.label}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, {
                            inductance: lPreset.val,
                          })
                        }
                        className={`px-1 py-1 rounded text-[10px] font-mono transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {lPreset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DC Voltage Editor */}
            {selectedComponent.type === 'dc_source' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">DC Voltage</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.voltage ?? 9} V
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={selectedComponent.params.voltage ?? 9}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val)) {
                        onUpdateComponentParams(selectedComponent.id, { voltage: val });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="48"
                  step="0.5"
                  value={selectedComponent.params.voltage ?? 9}
                  onChange={(e) =>
                    onUpdateComponentParams(selectedComponent.id, {
                      voltage: parseFloat(e.target.value),
                    })
                  }
                  className="w-full h-5"
                />
                <div className="flex gap-1 overflow-x-auto no-scrollbar">
                  {[1.5, 3.3, 5, 9, 12, 24].map((vVal) => {
                    const active = Math.abs((selectedComponent.params.voltage ?? 9) - vVal) < 0.01;
                    return (
                      <button
                        key={vVal}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, { voltage: vVal })
                        }
                        className={`flex-1 py-1 rounded text-[10px] font-mono shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {vVal}V
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* AC Generator Editor */}
            {selectedComponent.type === 'ac_source' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">AC Signal</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.voltage ?? 5} Vpk · {selectedComponent.params.frequency ?? 50} Hz
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={selectedComponent.params.voltage ?? 5}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { voltage: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Vpk</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="any"
                      min="0.1"
                      value={selectedComponent.params.frequency ?? 50}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { frequency: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Hz</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[#71717a] text-[11px] block">Waveform</span>
                  <div className="grid grid-cols-3 gap-1 p-0.5 bg-[#111113] rounded-md">
                    {(['sine', 'square', 'triangle'] as const).map((w) => (
                      <button
                        key={w}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, { waveform: w })
                        }
                        className={`py-1 rounded text-[10px] font-semibold uppercase transition-colors cursor-pointer ${
                          (selectedComponent.params.waveform || 'sine') === w
                            ? 'bg-[#fafafa] text-[#111113]'
                            : 'text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Square Wave Generator Editor */}
            {selectedComponent.type === 'square_wave' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Square Wave</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    ±{selectedComponent.params.voltage ?? 5}V · {selectedComponent.params.frequency ?? 50}Hz
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Peak Amp</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={selectedComponent.params.voltage ?? 5}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { voltage: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Frequency</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={selectedComponent.params.frequency ?? 50}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { frequency: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Hz</span>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-[#71717a] block mb-1">DC Offset</span>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      value={selectedComponent.params.dcOffset ?? 0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          onUpdateComponentParams(selectedComponent.id, { dcOffset: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                  </div>
                </div>
              </div>
            )}

            {/* Pulse Wave Generator Editor */}
            {selectedComponent.type === 'pulse_gen' && (
              <div className="px-4 py-3.5 space-y-3">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Pulse Generator</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.voltage ?? 5}V · {selectedComponent.params.frequency ?? 50}Hz
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">High Voltage</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={selectedComponent.params.voltage ?? 5}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { voltage: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Frequency</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        min="0.1"
                        value={selectedComponent.params.frequency ?? 50}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { frequency: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Hz</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-[#71717a]">Duty Cycle</span>
                    <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                      {Math.round((selectedComponent.params.dutyCycle ?? 0.5) * 100)}%
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="1"
                      max="99"
                      value={Math.round((selectedComponent.params.dutyCycle ?? 0.5) * 100)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          const clamped = Math.min(99, Math.max(1, val));
                          onUpdateComponentParams(selectedComponent.id, { dutyCycle: clamped / 100 });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">%</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="99"
                    step="1"
                    value={Math.round((selectedComponent.params.dutyCycle ?? 0.5) * 100)}
                    onChange={(e) =>
                      onUpdateComponentParams(selectedComponent.id, {
                        dutyCycle: parseInt(e.target.value, 10) / 100,
                      })
                    }
                    className="w-full h-5"
                  />
                  <div className="grid grid-cols-5 gap-1">
                    {[10, 25, 50, 75, 90].map((dPct) => (
                      <button
                        key={dPct}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, { dutyCycle: dPct / 100 })
                        }
                        className={`py-1 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                          Math.round((selectedComponent.params.dutyCycle ?? 0.5) * 100) === dPct
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {dPct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Transformer Ratio & Winding Editor */}
            {selectedComponent.type === 'transformer' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Turns Ratio (Ns / Np)</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {(selectedComponent.params.turnsRatio ?? 1.0).toFixed(2)}x
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.05"
                    max="20"
                    value={selectedComponent.params.turnsRatio ?? 1.0}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { turnsRatio: val });
                      }
                    }}
                    className="w-full bg-[#111113] rounded px-2.5 py-1.5 pr-12 text-xs font-mono text-[#fafafa] focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Ns/Np</span>
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { label: '10:1', val: 0.1 },
                    { label: '2:1', val: 0.5 },
                    { label: '1:1', val: 1.0 },
                    { label: '1:2', val: 2.0 },
                    { label: '1:10', val: 10.0 },
                  ].map((rPreset) => (
                    <button
                      key={rPreset.label}
                      onClick={() =>
                        onUpdateComponentParams(selectedComponent.id, { turnsRatio: rPreset.val })
                      }
                      className={`py-1 rounded text-[10px] font-mono cursor-pointer transition-colors ${
                        Math.abs((selectedComponent.params.turnsRatio ?? 1.0) - rPreset.val) < 0.01
                          ? 'bg-[#fafafa] text-[#111113] font-semibold'
                          : 'bg-[#222227] hover:bg-[#2c2c33] text-[#a1a1aa] hover:text-white'
                      }`}
                    >
                      {rPreset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Relay Coil & Threshold Editor */}
            {selectedComponent.type === 'relay' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Relay Coil</span>
                  <span
                    className={`font-mono font-semibold ${
                      selectedComponent.state?.energized ? 'text-[#4ade80]' : 'text-[#fbbf24]'
                    }`}
                  >
                    {selectedComponent.state?.energized ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Pickup V</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="48"
                        value={selectedComponent.params.pickupVoltage ?? 3.5}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { pickupVoltage: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Coil R</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="10"
                        min="10"
                        max="5000"
                        value={selectedComponent.params.coilResistance ?? 100}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val >= 1) {
                            onUpdateComponentParams(selectedComponent.id, { coilResistance: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Ω</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Diode / Zener Ratings */}
            {(selectedComponent.type === 'diode' || selectedComponent.type === 'zener_diode') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Forward Drop (Vf)</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.forwardVoltage ?? 0.7} V
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.05"
                    min="0.1"
                    max="5.0"
                    value={selectedComponent.params.forwardVoltage ?? 0.7}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { forwardVoltage: val });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                </div>
                {selectedComponent.type === 'zener_diode' && (
                  <div className="space-y-1">
                    <span className="text-[#71717a] text-[11px] block">Zener Breakdown (Vz)</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="1.0"
                        max="50"
                        value={selectedComponent.params.zenerVoltage ?? 5.1}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { zenerVoltage: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* LED Rating & Color */}
            {selectedComponent.type === 'led' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">LED Specs</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {Math.round((selectedComponent.params.maxCurrent ?? 0.035) * 1000)} mA
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="5"
                      max="1000"
                      value={Math.round((selectedComponent.params.maxCurrent ?? 0.035) * 1000)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { maxCurrent: val / 1000 });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">mA</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="1.0"
                      max="4.0"
                      value={selectedComponent.params.forwardVoltage ?? 2.0}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { forwardVoltage: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Vf</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[#71717a] text-[11px] block">Emitter Color</span>
                  <div className="flex gap-2.5">
                    {[
                      { id: 'red', bg: '#ef4444', label: 'Red' },
                      { id: 'green', bg: '#22c55e', label: 'Green' },
                      { id: 'blue', bg: '#3b82f6', label: 'Blue' },
                      { id: 'yellow', bg: '#eab308', label: 'Yellow' },
                      { id: 'white', bg: '#f8fafc', label: 'White' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, {
                            ledColor: c.id as CircuitComponent['params']['ledColor'],
                            forwardVoltage: c.id === 'blue' || c.id === 'white' ? 2.8 : 2.0,
                          })
                        }
                        title={c.label}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          selectedComponent.params.ledColor === c.id
                            ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#18181b]'
                            : 'opacity-80 hover:opacity-100 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.bg }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BJT Ratings */}
            {(selectedComponent.type === 'npn' || selectedComponent.type === 'pnp') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Current Gain (β)</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.beta ?? 100}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="5"
                    min="10"
                    max="1000"
                    value={selectedComponent.params.beta ?? 100}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { beta: val });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">β</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="400"
                  step="10"
                  value={selectedComponent.params.beta ?? 100}
                  onChange={(e) =>
                    onUpdateComponentParams(selectedComponent.id, {
                      beta: parseInt(e.target.value, 10),
                    })
                  }
                  className="w-full h-5"
                />
              </div>
            )}

            {/* MOSFET Ratings */}
            {(selectedComponent.type === 'n_mosfet' || selectedComponent.type === 'p_mosfet') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Threshold (Vth)</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.vth ?? (selectedComponent.type === 'n_mosfet' ? 2.0 : -2.0)} V
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      value={selectedComponent.params.vth ?? (selectedComponent.type === 'n_mosfet' ? 2.0 : -2.0)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          onUpdateComponentParams(selectedComponent.id, { vth: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Vth</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="1"
                      max="1000"
                      value={Math.round((selectedComponent.params.transconductance ?? 0.05) * 1000)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { transconductance: val / 1000 });
                        }
                      }}
                      className="w-full bg-[#111113] rounded px-2.5 py-1.5 pr-12 text-xs font-mono text-[#fafafa] focus:outline-none"
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">mA/V²</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#71717a] mb-1">
                    <span>Rds(on) Saturation</span>
                    <span className="font-mono text-[#d4d4d8]">{selectedComponent.params.rdsOn ?? 0.2} Ω</span>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.05"
                      min="0.01"
                      value={selectedComponent.params.rdsOn ?? 0.2}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { rdsOn: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Ω</span>
                  </div>
                </div>
              </div>
            )}

            {/* Piezo Buzzer Ratings */}
            {selectedComponent.type === 'buzzer' && (
              <div className="px-4 py-3.5 space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Resonance Freq</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.frequency ?? 880} Hz
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="10"
                    min="100"
                    max="10000"
                    value={selectedComponent.params.frequency ?? 880}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { frequency: val });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Hz</span>
                </div>
              </div>
            )}

            {/* PIR Motion Sensor Controls */}
            {selectedComponent.type === 'pir_sensor' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Motion State</span>
                  <span className={`font-mono font-semibold ${selectedComponent.params.motionDetected ? 'text-[#4ade80]' : 'text-[#71717a]'}`}>
                    {selectedComponent.params.motionDetected ? 'DETECTED' : 'IDLE'}
                  </span>
                </div>
                <button
                  onClick={() =>
                    onUpdateComponentParams(selectedComponent.id, {
                      motionDetected: !selectedComponent.params.motionDetected,
                    })
                  }
                  className={`w-full py-2 px-3 rounded font-medium text-xs transition-colors cursor-pointer ${
                    selectedComponent.params.motionDetected
                      ? 'bg-[#fafafa] text-[#111113] font-semibold'
                      : 'bg-[#222227] hover:bg-[#2c2c33] text-[#e4e4e7]'
                  }`}
                >
                  {selectedComponent.params.motionDetected ? 'Active (Click to Reset)' : 'Trigger Motion Pulse'}
                </button>
              </div>
            )}

            {/* Push Button & Switch State */}
            {selectedComponent.type === 'push_button' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Button State</span>
                  <span className={`font-mono font-semibold ${selectedComponent.params.pressed ? 'text-[#4ade80]' : 'text-[#71717a]'}`}>
                    {selectedComponent.params.pressed ? 'PRESSED' : 'RELEASED'}
                  </span>
                </div>
                <button
                  onClick={() =>
                    onUpdateComponentParams(selectedComponent.id, {
                      pressed: !selectedComponent.params.pressed,
                    })
                  }
                  className={`w-full py-2 px-3 rounded font-medium text-xs transition-colors cursor-pointer ${
                    selectedComponent.params.pressed
                      ? 'bg-[#fafafa] text-[#111113] font-semibold'
                      : 'bg-[#222227] hover:bg-[#2c2c33] text-[#e4e4e7]'
                  }`}
                >
                  {selectedComponent.params.pressed ? 'Release Button (Open)' : 'Push Button (Close)'}
                </button>
              </div>
            )}

            {selectedComponent.type === 'switch' && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Toggle Switch</span>
                  <span className={`font-mono font-semibold ${selectedComponent.params.closed ? 'text-[#4ade80]' : 'text-[#71717a]'}`}>
                    {selectedComponent.params.closed ? 'CLOSED (ON)' : 'OPEN (OFF)'}
                  </span>
                </div>
                <button
                  onClick={() =>
                    onUpdateComponentParams(selectedComponent.id, {
                      closed: !selectedComponent.params.closed,
                    })
                  }
                  className={`w-full py-2 px-3 rounded font-medium text-xs transition-colors cursor-pointer ${
                    selectedComponent.params.closed
                      ? 'bg-[#fafafa] text-[#111113] font-semibold'
                      : 'bg-[#222227] hover:bg-[#2c2c33] text-[#e4e4e7]'
                  }`}
                >
                  {selectedComponent.params.closed ? 'Open Switch' : 'Close Switch'}
                </button>
              </div>
            )}

            {/* Incandescent Bulb Ratings */}
            {selectedComponent.type === 'incandescent_bulb' && (
              <div className="px-4 py-3.5 space-y-2">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Rated Voltage</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {(selectedComponent.params.ratedVoltage ?? 5).toFixed(1)} V
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="240"
                    value={selectedComponent.params.ratedVoltage ?? 5}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { ratedVoltage: val });
                      }
                    }}
                    className={inputCls}
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                </div>
              </div>
            )}

            {/* DC & AC Motor Parameters */}
            {(selectedComponent.type === 'dc_motor' || selectedComponent.type === 'ac_motor') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Motor Specs</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {selectedComponent.params.ratedVoltage ?? 12}V · {selectedComponent.params.ratedRpm ?? (selectedComponent.type === 'dc_motor' ? 3000 : 1500)} RPM
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Rated V</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="1"
                        min="1"
                        max="240"
                        value={selectedComponent.params.ratedVoltage ?? 12}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { ratedVoltage: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Rated RPM</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="100"
                        min="100"
                        max="20000"
                        value={selectedComponent.params.ratedRpm ?? (selectedComponent.type === 'dc_motor' ? 3000 : 1500)}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { ratedRpm: val });
                          }
                        }}
                        className="w-full bg-[#111113] rounded px-2.5 py-1.5 pr-11 text-xs font-mono text-[#fafafa] focus:outline-none"
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">RPM</span>
                    </div>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-[#71717a] block mb-1">Winding Resistance</span>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="0.5"
                      max="1000"
                      value={selectedComponent.params.windingResistance ?? (selectedComponent.type === 'dc_motor' ? 10 : 20)}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val) && val > 0) {
                          onUpdateComponentParams(selectedComponent.id, { windingResistance: val });
                        }
                      }}
                      className={inputCls}
                    />
                    <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Ω</span>
                  </div>
                </div>
              </div>
            )}

            {/* 7-Segment Display Mode & Color */}
            {selectedComponent.type === 'seven_segment' && (
              <div className="px-4 py-3.5 space-y-3">
                <div className="space-y-1.5">
                  <span className="text-[#a1a1aa] text-[11px] font-medium block">Common Pin Mode</span>
                  <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#111113] rounded-md">
                    {([
                      { id: 'cathode', label: 'Common Cathode' },
                      { id: 'anode', label: 'Common Anode' },
                    ] as const).map((m) => (
                      <button
                        key={m.id}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, { commonMode: m.id })
                        }
                        className={`py-1.5 px-2 rounded text-[10px] font-medium cursor-pointer transition-colors ${
                          (selectedComponent.params.commonMode || 'cathode') === m.id
                            ? 'bg-[#fafafa] text-[#111113] font-semibold'
                            : 'text-[#a1a1aa] hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[#71717a] text-[11px] block">Segment Color</span>
                  <div className="flex gap-2.5">
                    {[
                      { id: 'red', bg: '#ef4444', label: 'Red' },
                      { id: 'green', bg: '#22c55e', label: 'Green' },
                      { id: 'blue', bg: '#3b82f6', label: 'Blue' },
                      { id: 'yellow', bg: '#eab308', label: 'Yellow' },
                      { id: 'white', bg: '#f8fafc', label: 'White' },
                    ].map((c) => (
                      <button
                        key={c.id}
                        onClick={() =>
                          onUpdateComponentParams(selectedComponent.id, {
                            ledColor: c.id as CircuitComponent['params']['ledColor'],
                          })
                        }
                        title={c.label}
                        className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${
                          (selectedComponent.params.ledColor || 'red') === c.id
                            ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#18181b]'
                            : 'opacity-80 hover:opacity-100 hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.bg }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ADC & DAC Parameters */}
            {(selectedComponent.type === 'adc' || selectedComponent.type === 'dac') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div>
                  <span className="text-[11px] text-[#a1a1aa] font-medium block mb-1.5">Resolution</span>
                  <select
                    value={selectedComponent.params.resolution ?? 4}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) as 4 | 8 | 10 | 12;
                      onUpdateComponentParams(selectedComponent.id, { resolution: val });
                    }}
                    className="w-full bg-[#111113] rounded px-2.5 py-1.5 text-xs font-mono text-[#fafafa] focus:outline-none cursor-pointer"
                  >
                    <option value={4}>4-Bit (0 - 15)</option>
                    <option value={8}>8-Bit (0 - 255)</option>
                    <option value={10}>10-Bit (0 - 1023)</option>
                    <option value={12}>12-Bit (0 - 4095)</option>
                  </select>
                </div>

                <div className="flex justify-between items-center text-[11px] pt-1">
                  <span className="text-[#71717a]">Reference Voltage (Vref)</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {(selectedComponent.params.vref ?? 5.0).toFixed(1)} V
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="24"
                    value={selectedComponent.params.vref ?? 5.0}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!isNaN(val) && val > 0) {
                        onUpdateComponentParams(selectedComponent.id, { vref: val });
                      }
                    }}
                    className="w-full bg-[#111113] rounded px-2.5 py-1.5 pr-11 text-xs font-mono text-[#fafafa] focus:outline-none"
                  />
                  <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">Vref</span>
                </div>
                {selectedComponent.type === 'adc' ? (
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Logic High (Vcc)</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.5"
                        min="1.5"
                        max="15"
                        value={selectedComponent.params.vcc ?? 5.0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { vcc: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Input Threshold (Vth)</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="10"
                        value={selectedComponent.params.vth ?? 2.5}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { vth: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 555 Timer Pinout Reference */}
            {selectedComponent.type === 'timer_555' && (
              <div className="px-4 py-3.5 space-y-2 text-[11px]">
                <span className="text-[#a1a1aa] font-medium block">555 Timer Pinout</span>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] text-[#a1a1aa]">
                  <span>RST: Reset (Low)</span>
                  <span>VCC: +5..15V</span>
                  <span>TRG: &lt; 1/3 Vcc</span>
                  <span>DIS: Open Col</span>
                  <span>THR: &gt; 2/3 Vcc</span>
                  <span>OUT: Driver</span>
                  <span>GND: 0V</span>
                  <span>CTL: 2/3 Vcc</span>
                </div>
              </div>
            )}

            {/* Logic Gate Parameters */}
            {selectedComponent.type.startsWith('gate_') && (
              <div className="px-4 py-3.5 space-y-2.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#a1a1aa] font-medium">Logic Levels</span>
                  <span className="font-mono text-[#fafafa] font-semibold tabular-nums">
                    {(selectedComponent.params.vcc ?? 5.0).toFixed(1)}V · Vth {(selectedComponent.params.vth ?? 2.5).toFixed(1)}V
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">High V (Vcc)</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.5"
                        min="1.5"
                        max="15"
                        value={selectedComponent.params.vcc ?? 5.0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { vcc: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#71717a] block mb-1">Threshold Vth</span>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0.5"
                        max="10"
                        value={selectedComponent.params.vth ?? 2.5}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val) && val > 0) {
                            onUpdateComponentParams(selectedComponent.id, { vth: val });
                          }
                        }}
                        className={inputCls}
                      />
                      <span className="absolute right-2.5 top-1.5 text-[10px] text-[#71717a] font-mono">V</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* Desktop Sidebar */}
      <AnimatePresence>
        {isVisible && (
          <motion.aside
            key="desktop-inspector"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:flex w-72 border-l border-[#27272a] bg-[#18181b] flex-col select-none shrink-0"
          >
            {bodyContent}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Sheet Modal (Only opened on explicit request) */}
      <AnimatePresence>
        {isVisible && isMobileOpen && (
          <motion.div
            key="mobile-inspector-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 md:hidden flex flex-col justify-end"
          >
            <div
              className="fixed inset-0 bg-black/75"
              onClick={onClose}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="relative w-full max-h-[82vh] bg-[#18181b] border-t border-[#27272a] rounded-t-2xl shadow-2xl z-10 flex flex-col overflow-hidden pb-safe"
            >
              {bodyContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
