/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { ComponentType } from '../types/circuit';
import { StandardSymbolIcon } from './StandardSchematicSymbols';

interface ComponentPaletteProps {
  onAddComponent: (type: ComponentType) => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

interface PaletteItem {
  type: ComponentType;
  label: string;
  category: 'sources' | 'passives' | 'semiconductors' | 'controls' | 'meters' | 'sensors';
  hint: string;
  symbolLabel?: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  // Sensors
  { type: 'photoresistor', label: 'Photoresistor (LDR)', category: 'sensors', hint: 'Light-dependent resistor (Lux)' },
  { type: 'thermistor', label: 'NTC Thermistor', category: 'sensors', hint: 'Temp-dependent resistor (°C)' },
  { type: 'pir_sensor', label: 'PIR Motion Sensor', category: 'sensors', hint: 'Infrared motion detector module' },
  { type: 'temp_sensor', label: 'Analog Temp Sensor', category: 'sensors', hint: 'Linear 10mV/°C temperature probe' },
  { type: 'sound_sensor', label: 'Sound / Mic Sensor', category: 'sensors', hint: 'Acoustic sound sensor module' },

  // Sources
  { type: 'dc_source', label: 'DC Voltage Source', category: 'sources', hint: 'Constant DC potential' },
  { type: 'ac_source', label: 'AC Generator', category: 'sources', hint: 'Sine wave AC source' },
  { type: 'square_wave', label: 'Square Wave', category: 'sources', hint: 'Bipolar symmetrical square wave' },
  { type: 'pulse_gen', label: 'Pulse Gen (PWM)', category: 'sources', hint: 'Pulse train with editable duty cycle' },
  { type: 'ground', label: 'Ground (0V Ref)', category: 'sources', hint: 'Zero-volt reference potential' },

  // Passives
  { type: 'resistor', label: 'Resistor', category: 'passives', hint: 'Linear resistance (Ω)' },
  { type: 'potentiometer', label: 'Potentiometer', category: 'passives', hint: 'Variable 3-terminal divider' },
  { type: 'capacitor', label: 'Capacitor', category: 'passives', hint: 'Electrostatic charge storage (F)' },
  { type: 'inductor', label: 'Inductor', category: 'passives', hint: 'Magnetic flux storage (H)' },
  { type: 'transformer', label: 'Transformer', category: 'passives', hint: 'Isolated AC step-up / step-down' },

  // Semiconductors
  { type: 'diode', label: 'PN Diode', category: 'semiconductors', hint: 'One-way current rectifier' },
  { type: 'zener_diode', label: 'Zener Diode', category: 'semiconductors', hint: 'Reverse breakdown regulator' },
  { type: 'led', label: 'LED', category: 'semiconductors', hint: 'Light emitting diode' },
  { type: 'incandescent_bulb', label: 'Light Bulb', category: 'semiconductors', hint: 'Thermal filament lamp' },
  { type: 'npn', label: 'NPN BJT', category: 'semiconductors', hint: 'Bipolar current amplifier' },
  { type: 'pnp', label: 'PNP BJT', category: 'semiconductors', hint: 'Complementary bipolar transistor' },
  { type: 'n_mosfet', label: 'N-MOSFET', category: 'semiconductors', hint: 'Voltage-controlled N-FET' },
  { type: 'p_mosfet', label: 'P-MOSFET', category: 'semiconductors', hint: 'Voltage-controlled P-FET' },

  // Controls, ICs & Logic
  { type: 'opamp', label: 'Op-Amp', category: 'controls', hint: 'High-gain differential op-amp' },
  { type: 'timer_555', label: '555 Timer IC', category: 'controls', hint: 'Precision astable / monostable timer' },
  { type: 'adc', label: 'ADC Converter', category: 'controls', hint: '4 / 8 / 10 / 12-bit analog-to-digital' },
  { type: 'dac', label: 'DAC Converter', category: 'controls', hint: '4 / 8 / 10 / 12-bit digital-to-analog' },
  { type: 'seven_segment', label: '7-Segment LED', category: 'controls', hint: 'Numeric LED display (a-g, dp)' },
  { type: 'gate_and', label: 'AND Gate', category: 'controls', hint: '2-input digital AND logic' },
  { type: 'gate_or', label: 'OR Gate', category: 'controls', hint: '2-input digital OR logic' },
  { type: 'gate_not', label: 'NOT Gate', category: 'controls', hint: 'Single-input logic inverter' },
  { type: 'gate_nand', label: 'NAND Gate', category: 'controls', hint: '2-input inverted AND logic' },
  { type: 'gate_nor', label: 'NOR Gate', category: 'controls', hint: '2-input inverted OR logic' },
  { type: 'gate_xor', label: 'XOR Gate', category: 'controls', hint: '2-input exclusive OR logic' },
  { type: 'gate_xnor', label: 'XNOR Gate', category: 'controls', hint: '2-input exclusive NOR logic' },
  { type: 'switch', label: 'SPST Switch', category: 'controls', hint: 'Single-pole single-throw' },
  { type: 'push_button', label: 'Push Button', category: 'controls', hint: 'Normally-open momentary switch' },
  { type: 'relay', label: 'SPDT Relay', category: 'controls', hint: 'Electromagnetic coil switch (NC/NO)' },
  { type: 'dc_motor', label: 'DC Motor', category: 'controls', hint: 'Permanent-magnet DC actuator (RPM)' },
  { type: 'ac_motor', label: 'AC Motor', category: 'controls', hint: 'Alternating-current induction motor' },
  { type: 'buzzer', label: 'Piezo Buzzer', category: 'controls', hint: 'Acoustic audio transducer' },

  // Meters
  { type: 'voltmeter', label: 'Voltmeter', category: 'meters', hint: 'High-Z voltage probe' },
  { type: 'ammeter', label: 'Ammeter', category: 'meters', hint: 'Low-Z series current probe' },
  { type: 'ohmmeter', label: 'Ohmmeter', category: 'meters', hint: 'Direct resistance probe (Ω)' },
];

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'sources', label: 'Power' },
  { id: 'passives', label: 'Passives' },
  { id: 'semiconductors', label: 'Active' },
  { id: 'controls', label: 'IC & Logic' },
  { id: 'sensors', label: 'Sensors' },
  { id: 'meters', label: 'Meters' },
] as const;

export const ComponentPalette: React.FC<ComponentPaletteProps> = ({
  onAddComponent,
  isOpenMobile = false,
  onCloseMobile,
}) => {
  const [search, setSearch] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [hoveredHint, setHoveredHint] = useState<string | null>(null);

  const filteredItems = PALETTE_ITEMS.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.label.toLowerCase().includes(q) ||
      item.hint.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q);
    const matchesCat = activeCategory === 'all' || item.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const content = (
    <div className="flex flex-col h-full bg-[#18181b] text-[#f4f4f5] select-none border-r border-[#27272a]">
      {/* Header & Borderless Search */}
      <div className="px-3 pt-3 pb-0 border-b border-[#27272a]">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xs font-semibold tracking-tight text-[#fafafa]">
              Components
            </span>
            <span className="text-[11px] font-mono text-[#71717a] tabular-nums">
              {filteredItems.length}
            </span>
          </div>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 rounded text-[#a1a1aa] hover:text-white hover:bg-white/[0.08] md:hidden cursor-pointer transition-colors"
              title="Close Panel"
              aria-label="Close parts catalog"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Recessed Borderless Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[#71717a] pointer-events-none" />
          <input
            type="text"
            placeholder="Search parts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111113] rounded-md pl-8 pr-7 py-1.5 text-xs text-[#fafafa] placeholder-[#52525b] focus:outline-none transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1.5 p-0.5 rounded text-[#71717a] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Tabs with Smooth Sliding Underline */}
        <div className="flex gap-1 mt-2 overflow-x-auto no-scrollbar text-[11px]">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative px-2 py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#fafafa] font-semibold'
                    : 'text-[#71717a] hover:text-[#d4d4d8]'
                }`}
              >
                {cat.label}
                {isActive && (
                  <motion.div
                    layoutId="palette-cat-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute left-1 right-1 bottom-0 h-[2px] bg-[#f97316]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Borderless 2-Column CAD Symbol Grid */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="grid grid-cols-2 gap-1">
          {filteredItems.map((item) => (
            <button
              key={item.type}
              onClick={() => {
                onAddComponent(item.type);
                if (isOpenMobile && onCloseMobile) {
                  onCloseMobile();
                }
              }}
              onMouseEnter={() => setHoveredHint(item.hint)}
              onMouseLeave={() => setHoveredHint(null)}
              title={item.hint}
              className="text-center px-2 py-2.5 rounded-md bg-transparent hover:bg-[#222227] active:bg-[#2a2a31] active:scale-[0.97] transition-all flex flex-col items-center justify-center gap-2 min-h-[76px] group cursor-pointer"
            >
              <div className="w-7 h-7 flex items-center justify-center text-[#d4d4d8] group-hover:text-white transition-colors">
                <StandardSymbolIcon type={item.type} className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-medium text-[#a1a1aa] group-hover:text-[#fafafa] transition-colors leading-tight line-clamp-2 w-full">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 px-4 text-xs text-[#71717a]">
            No components match &quot;{search}&quot;
          </div>
        )}
      </div>

      {/* Quiet Spec Readout Footer */}
      <div className="hidden md:flex h-7 px-3 border-t border-[#27272a] items-center text-[11px] text-[#71717a] truncate shrink-0">
        {hoveredHint || 'Click symbol to place on canvas'}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#18181b] flex-col select-none shrink-0">
        {content}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {isOpenMobile && (
          <motion.div
            key="mobile-palette-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 md:hidden flex"
          >
            <div
              className="fixed inset-0 bg-black/75"
              onClick={onCloseMobile}
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              className="relative w-80 max-w-[85vw] h-full bg-[#18181b] shadow-2xl z-10"
            >
              {content}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
