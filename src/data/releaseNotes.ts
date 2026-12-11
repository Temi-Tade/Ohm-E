/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const CURRENT_APP_VERSION = '1.3.0';
export const RELEASE_NOTES_STORAGE_KEY = 'ohm_e_last_seen_release_v1';

export type ReleaseChangeCategory = 'added' | 'improved' | 'fixed';

export interface ReleaseChangeItem {
  category: ReleaseChangeCategory;
  text: string;
}

export interface ReleaseNoteEntry {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: ReleaseChangeItem[];
}

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '1.3.0',
    date: 'Release 1.3',
    title: 'Configurable ADC/DAC Converters & Release Tracking',
    summary:
      'Expanded mixed-signal converter support, cleaner component inspection, and automatic changelog notifications.',
    changes: [
      {
        category: 'added',
        text: 'Resolution selector dropdown on ADC and DAC blocks supporting 4-bit, 8-bit, 10-bit, and 12-bit configurations with dynamic schematic pins and MNA solver scaling.',
      },
      {
        category: 'added',
        text: 'Release Notes modal that highlights new features automatically after updates and stays accessible from the top toolbar.',
      },
      {
        category: 'improved',
        text: 'Cleaned up the Property Inspector and Oscilloscope channel chips by hiding internal element IDs while preserving full circuit topology.',
      },
      {
        category: 'added',
        text: 'Live toast alerts for import/export actions, terminal short circuits, overloaded sources, burned-out components, and live ohmmeter probes.',
      },
    ],
  },
  {
    version: '1.2.0',
    date: 'Release 1.2',
    title: 'Expanded Library, Multi-Format Export & Auto-Save',
    summary:
      'Major component expansion, schematic/PCB export workflows, and persistent local workspaces.',
    changes: [
      {
        category: 'added',
        text: 'Added ADC, DAC, 555 Timer, 7-Segment Display, DC & AC Motors, Incandescent Light Bulb, Ohmmeter, and Digital Logic Gates.',
      },
      {
        category: 'added',
        text: 'Multi-format Export modal supporting Circuit JSON, Print/PDF, High-DPI PNG, IC Chip Pinout, and PCB Footprint sheets.',
      },
      {
        category: 'added',
        text: 'Automatic browser workspace persistence so circuits, simulation settings, and scope configuration restore on reload.',
      },
      {
        category: 'improved',
        text: 'Refined orthogonal Manhattan wire routing around component bodies and placed relay NO/NC/COM pin labels outside the package.',
      },
    ],
  },
  {
    version: '1.1.0',
    date: 'Release 1.1',
    title: 'Multi-Channel Oscilloscope & Responsive Layout',
    summary:
      'User-driven waveform probing and desktop/mobile layout refinements.',
    changes: [
      {
        category: 'improved',
        text: 'Oscilloscope starts clean with zero preselected traces and probes only the components or wires you select.',
      },
      {
        category: 'improved',
        text: 'Unified Square Wave Generator controls and streamlined mobile header controls without redundant scope toggles.',
      },
    ],
  },
];
