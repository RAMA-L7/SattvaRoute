import type { DieScenarioId } from './sattvaData';

export interface DefComponent {
  inst: string;
  master: string;
  status: string;
  x: number;
  y: number;
  w: number;
  h: number;
  orient: string;
}

export interface DefPin {
  name: string;
  dir: string;
  layer: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LefMacroPinRect {
  name: string;
  dir: string;
  layer: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DefWireSegment {
  net: string;
  layer: string;
  w: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  special: boolean;
}

export interface TechMetalLayer {
  name: string;
  direction: 'HORIZONTAL' | 'VERTICAL' | null;
  width: number;
  spacing: number | null;
  pitch: number;
  thickness: number | null;
  height: number | null;
}

export interface NangateDefBundle {
  dbu: number;
  dieUm: { x1: number; y1: number; x2: number; y2: number };
  metalLayers: Record<string, TechMetalLayer>;
  asapMetals: Record<string, Omit<TechMetalLayer, 'thickness' | 'height'>>;
  masterCounts: Record<string, number>;
  components: DefComponent[];
  pins: DefPin[];
  fakeramPins: LefMacroPinRect[];
  specialSegments: DefWireSegment[];
  signalSegments: DefWireSegment[];
  stats: {
    totalComponents: number;
    totalSignalPins: number;
    fakeramSignalPins: number;
    specialNetCount: number;
    signalNetCount: number;
    specialSegmentCount: number;
    signalSegmentCount: number;
    signalLayerSegments: Record<string, number>;
    specialLayerSegments: Record<string, number>;
  };
}

let cachedRealDefPromise: Promise<NangateDefBundle> | null = null;

export function loadNangateRealDef(): Promise<NangateDefBundle> {
  if (!cachedRealDefPromise) {
    cachedRealDefPromise = import('./nangateRealDef.json').then(
      (mod) => mod.default as NangateDefBundle
    );
  }
  return cachedRealDefPromise;
}

export const NANGATE_DEF_STATS = {
  totalComponents: 1273,
  totalSignalPins: 105,
  fakeramSignalPins: 105,
  signalNetCount: 209,
  signalSegmentCount: 1658,
  specialSegmentCount: 96,
};

export interface DesignPortBus {
  name: string;
  direction: 'INPUT' | 'OUTPUT';
  width: number;
  side: string;
  netRange: string;
  layer: string;
}

export interface DesignCellGroup {
  cellType: string;
  count: number;
  role: string;
}

export interface MetalLayerSpec {
  layer: string;
  direction: string;
  widthUm: string;
  spacingUm: string;
  pitchUm: string;
  thicknessUm: string;
  heightUm: string;
  role: string;
  colorHexLight: number;
  colorHexDark: number;
}

export interface ExactMacroPin {
  name: string;
  direction: 'INPUT' | 'OUTPUT' | 'INOUT';
  use: 'SIGNAL' | 'POWER' | 'GROUND';
  layer: 'M3' | 'M4';
  localXUm: number;
  localYUm: number;
  note?: string;
}

export interface DesignArchitectureSpec {
  designId: 'nangate_macro_control' | 'sattva_sram';
  topModule: string;
  platform: string;
  macroInstance: string;
  macroModule: string;
  dieUm: { w: number; h: number };
  coreUm: { x1: number; y1: number; x2: number; y2: number };
  macroRectUm: { x: number; y: number; w: number; h: number; halo: number };
  counts: {
    ports: number;
    inputs: number;
    outputs: number;
    macros: number;
    stdCells: number;
    totalInstances: number;
    wiresOrNets: number;
    macroPins: number;
  };
  provenanceNote: string;
  portBuses: DesignPortBus[];
  cellInventory: DesignCellGroup[];
  metalStack: MetalLayerSpec[];
}

export const NANGATE_MACRO_SPEC: DesignArchitectureSpec = {
  designId: 'nangate_macro_control',
  topModule: 'sattva_macro_top',
  platform: 'nangate45 (typical, 1.1 V, 25 °C)',
  macroInstance: 'u_macro',
  macroModule: 'fakeram45_64x32',
  dieUm: { w: 100, h: 100 },
  coreUm: { x1: 2.09, y1: 2.8, x2: 97.85, y2: 98.0 },
  macroRectUm: { x: 4.09, y: 4.865, w: 20.14, h: 61.6, halo: 2 },
  counts: {
    ports: NANGATE_DEF_STATS.totalSignalPins,
    inputs: 73,
    outputs: 32,
    macros: 1,
    stdCells: NANGATE_DEF_STATS.totalComponents - 1,
    totalInstances: NANGATE_DEF_STATS.totalComponents,
    wiresOrNets: NANGATE_DEF_STATS.signalNetCount,
    macroPins: NANGATE_DEF_STATS.fakeramSignalPins,
  },
  provenanceNote:
    'Exact zero-assumption geometry parsed from 6_final.def (1,273 components, 105 signal I/O pins, 209 signal nets / 1,658 routed segments, 96 PDN segments), fakeram45_64x32.lef (105 pins), and NangateOpenCellLibrary.tech.lef (metal1–metal10 width, spacing, pitch, thickness, height).',
  portBuses: [
    {
      name: 'w_mask_in[31:0]',
      direction: 'INPUT',
      width: 32,
      side: 'WEST (x=0.07 µm)',
      netRange: '32 input pins on metal5 (0.14 × 0.14 µm)',
      layer: 'metal5',
    },
    {
      name: 'wd_in[31:0]',
      direction: 'INPUT',
      width: 32,
      side: 'WEST (x=0.07 µm)',
      netRange: '32 input pins on metal5 (0.14 × 0.14 µm)',
      layer: 'metal5',
    },
    {
      name: 'addr_in[5:0]',
      direction: 'INPUT',
      width: 6,
      side: 'WEST (x=0.07 µm)',
      netRange: '6 input pins (y=14.63..17.99 µm)',
      layer: 'metal5',
    },
    {
      name: 'we_in, ce_in, clk',
      direction: 'INPUT',
      width: 3,
      side: 'WEST (x=0.07 µm)',
      netRange: 'clk @ (0.07, 9.59), ce_in @ 10.15, we_in @ 10.71 µm',
      layer: 'metal5',
    },
    {
      name: 'rd_out[31:0]',
      direction: 'OUTPUT',
      width: 32,
      side: 'WEST (x=0.07 µm)',
      netRange: '32 output pins (rd_out[26] @ y=38.15 µm)',
      layer: 'metal5',
    },
  ],
  cellInventory: [
    {
      cellType: 'fakeram45_64x32 (u_macro)',
      count: 1,
      role: 'FIXED (4.09, 4.865) µm FS · 20.14 × 61.60 µm · 2 µm soft halo',
    },
    {
      cellType: 'BUF_X1 (0.57 × 1.40 µm)',
      count: 104,
      role: 'Active I/O buffer instances (input1..input72, output73..output104)',
    },
    {
      cellType: 'TAPCELL_X1 (0.19 × 1.40 µm)',
      count: 136,
      role: 'Fixed well-tap and row boundary edge cells',
    },
    {
      cellType: 'FILLCELL_X1..X32 (0.19..6.08 × 1.40 µm)',
      count: 1032,
      role: '828×X32, 53×X16, 16×X8, 47×X4, 60×X2, 28×X1 row fillers',
    },
  ],
  metalStack: [
    { layer: 'metal1', direction: 'HORIZONTAL', widthUm: '0.07 µm', spacingUm: '0.065 µm', pitchUm: '0.14 µm', thicknessUm: '0.13 µm', heightUm: '0.37 µm', role: 'StdCell followpins (VDD/VSS, 69 PDN segs)', colorHexLight: 0x475569, colorHexDark: 0x64748b },
    { layer: 'metal2', direction: 'VERTICAL', widthUm: '0.07 µm', spacingUm: '0.07 µm', pitchUm: '0.19 µm', thicknessUm: '0.14 µm', heightUm: '0.62 µm', role: 'Vertical local signal routing (210 segs)', colorHexLight: 0x1d4ed8, colorHexDark: 0x38bdf8 },
    { layer: 'metal3', direction: 'HORIZONTAL', widthUm: '0.07 µm', spacingUm: '0.07 µm', pitchUm: '0.14 µm', thicknessUm: '0.14 µm', heightUm: '0.88 µm', role: 'Horizontal signal & macro pin access (366 segs)', colorHexLight: 0x057855, colorHexDark: 0x31d297 },
    { layer: 'metal4', direction: 'VERTICAL', widthUm: '0.14 µm', spacingUm: '0.14 µm', pitchUm: '0.28 µm', thicknessUm: '0.28 µm', heightUm: '1.14 µm', role: 'Vertical signal & PDN stripes (221 sig + 4 PDN)', colorHexLight: 0x4f46e5, colorHexDark: 0x818cf8 },
    { layer: 'metal5', direction: 'HORIZONTAL', widthUm: '0.14 µm', spacingUm: '0.14 µm', pitchUm: '0.28 µm', thicknessUm: '0.28 µm', heightUm: '1.71 µm', role: 'Horizontal signal, 105 I/O pins & macro PG (462 sig)', colorHexLight: 0x0284c7, colorHexDark: 0x22d3ee },
    { layer: 'metal6', direction: 'VERTICAL', widthUm: '0.14 µm', spacingUm: '0.14 µm', pitchUm: '0.28 µm', thicknessUm: '0.28 µm', heightUm: '2.28 µm', role: 'Vertical upper routing & macro PG straps (266 sig)', colorHexLight: 0x0f766e, colorHexDark: 0x2dd4bf },
    { layer: 'metal7', direction: 'HORIZONTAL', widthUm: '0.4 µm', spacingUm: '0.4 µm', pitchUm: '0.8 µm', thicknessUm: '0.8 µm', heightUm: '2.85 µm', role: 'Horizontal top signal & VDD/VSS PG rails (94 sig)', colorHexLight: 0x0369a1, colorHexDark: 0x60a5fa },
    { layer: 'metal8', direction: 'VERTICAL', widthUm: '0.4 µm', spacingUm: '0.4 µm', pitchUm: '0.8 µm', thicknessUm: '0.8 µm', heightUm: '4.47 µm', role: 'Vertical long signal routing (29 segs)', colorHexLight: 0x6d28d9, colorHexDark: 0xa78bfa },
    { layer: 'metal9', direction: 'HORIZONTAL', widthUm: '0.8 µm', spacingUm: '0.8 µm', pitchUm: '1.6 µm', thicknessUm: '2 µm', heightUm: '6.09 µm', role: 'Horizontal upper signal routing (9 segs)', colorHexLight: 0xb45309, colorHexDark: 0xfbbf24 },
    { layer: 'metal10', direction: 'VERTICAL', widthUm: '0.8 µm', spacingUm: '0.8 µm', pitchUm: '1.6 µm', thicknessUm: '2 µm', heightUm: '10.09 µm', role: 'Vertical top signal routing (1 seg)', colorHexLight: 0xb91c1c, colorHexDark: 0xf87171 },
  ],
};

export const SRAM_X4X4X1_PINS: ExactMacroPin[] = [
  { name: 'vdd', direction: 'INOUT', use: 'POWER', layer: 'M3', localXUm: 0.126, localYUm: 11.2865, note: 'Under M5 strap x=1.320..1.440' },
  { name: 'vss', direction: 'INOUT', use: 'GROUND', layer: 'M3', localXUm: 0.162, localYUm: 11.3265, note: 'Under M5 strap x=1.320..1.440' },
  { name: 'D[0]', direction: 'INPUT', use: 'SIGNAL', layer: 'M3', localXUm: 1.620, localYUm: 2.2005, note: 'DRT-0419 off-track warning' },
  { name: 'D[1]', direction: 'INPUT', use: 'SIGNAL', layer: 'M3', localXUm: 1.620, localYUm: 1.1205, note: 'DRT-0419 off-track warning' },
  { name: 'D[2]', direction: 'INPUT', use: 'SIGNAL', layer: 'M3', localXUm: 1.620, localYUm: 11.4075, note: 'DRT-0419 off-track warning' },
  { name: 'D[3]', direction: 'INPUT', use: 'SIGNAL', layer: 'M3', localXUm: 1.620, localYUm: 12.4875, note: 'DRT-0419 off-track warning' },
  { name: 'Q[0]', direction: 'OUTPUT', use: 'SIGNAL', layer: 'M3', localXUm: 2.203, localYUm: 1.753, note: 'DRT-0419 off-track warning' },
  { name: 'Q[1]', direction: 'OUTPUT', use: 'SIGNAL', layer: 'M3', localXUm: 2.203, localYUm: 0.673, note: 'DRT-0419 off-track warning' },
  { name: 'Q[2]', direction: 'OUTPUT', use: 'SIGNAL', layer: 'M3', localXUm: 2.203, localYUm: 11.855, note: 'DRT-0419 off-track warning' },
  { name: 'Q[3]', direction: 'OUTPUT', use: 'SIGNAL', layer: 'M3', localXUm: 2.203, localYUm: 12.935, note: 'DRT-0419 off-track warning' },
  { name: 'clk', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 8.388, note: 'DRT-0073: No access point' },
  { name: 'ce_n', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 8.580 },
  { name: 'oe_n', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 7.236 },
  { name: 'we_n', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 5.604 },
  { name: 'sdel[0]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 5.892, note: 'DRT-0305 tie net zero_' },
  { name: 'sdel[1]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 7.140, note: 'DRT-0305 tie net zero_' },
  { name: 'sdel[2]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 5.796, note: 'DRT-0305 tie net zero_' },
  { name: 'sdel[3]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 8.676, note: 'DRT-0305 tie net zero_' },
  { name: 'A[0]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 5.028 },
  { name: 'A[1]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 7.812 },
  { name: 'A[2]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 7.908, note: 'DRT-0305 tie net zero_' },
  { name: 'A[3]', direction: 'INPUT', use: 'SIGNAL', layer: 'M4', localXUm: 3.576, localYUm: 6.660, note: 'DRT-0305 tie net zero_' },
];

export const SATTVA_SRAM_SPEC: DesignArchitectureSpec = {
  designId: 'sattva_sram',
  topModule: 'sattva_ctrl',
  platform: 'asap7 (TC corner, 0.70 V, 0 °C · historical)',
  macroInstance: 'u_sram',
  macroModule: 'sram_x4x4x1',
  dieUm: { w: 30, h: 30 },
  coreUm: { x1: 1.08, y1: 1.08, x2: 28.92, y2: 28.92 },
  macroRectUm: { x: 1.23, y: 8.184, w: 3.672, h: 13.608, halo: 4 },
  counts: {
    ports: 4,
    inputs: 2,
    outputs: 2,
    macros: 1,
    stdCells: 56,
    totalInstances: 57,
    wiresOrNets: 62,
    macroPins: 22,
  },
  provenanceNote:
    'Die (30×30 µm), core (1.08..28.92 µm), macro bbox (1.230, 8.184), 22 LEF pins (sram_x4x4x1.lef), M1–M9 tech LEF width/spacing/pitch (asap7_tech_1x_201209.lef), PDN stripes (pdn_sattva.tcl), and 57 synthesized cell counts (synth_stat.txt) are exact; ASAP7 aborted at pin_access before writing 6_final.def, so stdcell positions are illustrative.',
  portBuses: [
    { name: 'clk', direction: 'INPUT', width: 1, side: 'WEST', netRange: 'Primary FSM & SRAM clock', layer: 'M4' },
    { name: 'rst_n', direction: 'INPUT', width: 1, side: 'SOUTH', netRange: 'Synchronous active-low reset', layer: 'M3' },
    { name: 'done', direction: 'OUTPUT', width: 1, side: 'EAST', netRange: 'Self-test sequence complete', layer: 'M3' },
    { name: 'error', direction: 'OUTPUT', width: 1, side: 'EAST', netRange: 'Readback mismatch flag', layer: 'M3' },
  ],
  cellInventory: [
    { cellType: 'sram_x4x4x1 (u_sram)', count: 1, role: 'FIXED (1.230, 8.184) µm R0 · 3.672 × 13.608 µm · 4 µm halo' },
    { cellType: 'DFFHQNx1_ASAP7_75t_R', count: 10, role: 'FSM state[2:0], addr[1:0], wdata[3:0], done, error registers' },
    { cellType: 'NAND2xp33_ASAP7_75t_R', count: 36, role: 'Next-state & SRAM control combinational logic' },
    { cellType: 'NAND3xp33_ASAP7_75t_R', count: 4, role: 'Address/mode decode gates' },
    { cellType: 'NAND4xp25_ASAP7_75t_R', count: 1, role: '4-input mismatch reduction gate' },
    { cellType: 'XOR2x2_ASAP7_75t_R', count: 5, role: 'Readback Q[3:0] vs expected comparator' },
  ],
  metalStack: [
    { layer: 'M1', direction: 'VERTICAL', widthUm: '0.018 µm', spacingUm: '0.018 µm', pitchUm: '0.036 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'Standard-cell followpins (pdn_sattva.tcl: 0.018 µm, pitch 0.54 µm)', colorHexLight: 0x475569, colorHexDark: 0x64748b },
    { layer: 'M2', direction: 'HORIZONTAL', widthUm: '0.018 µm', spacingUm: '0.018 µm', pitchUm: '0.045 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'Horizontal followpin bridge & local cell routing', colorHexLight: 0x1d4ed8, colorHexDark: 0x38bdf8 },
    { layer: 'M3', direction: 'VERTICAL', widthUm: '0.018 µm', spacingUm: '0.018 µm', pitchUm: '0.036 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'Macro vdd/vss taps & D[0:3]/Q[0:3] pins (DRT-0419)', colorHexLight: 0x057855, colorHexDark: 0x31d297 },
    { layer: 'M4', direction: 'HORIZONTAL', widthUm: '0.024 µm', spacingUm: '0.024 µm', pitchUm: '0.048 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'Macro clk (DRT-0073), ce_n, oe_n, we_n, sdel[0:3], A[0:3]', colorHexLight: 0x4f46e5, colorHexDark: 0x818cf8 },
    { layer: 'M5', direction: 'VERTICAL', widthUm: '0.024 µm', spacingUm: '0.024 µm', pitchUm: '0.048 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'PDN vertical straps (0.12 µm width, 5.4 µm pitch, 0.300 µm offset)', colorHexLight: 0x0f766e, colorHexDark: 0x2dd4bf },
    { layer: 'M6', direction: 'HORIZONTAL', widthUm: '0.032 µm', spacingUm: '0.032 µm', pitchUm: '0.064 µm', thicknessUm: 'n/a', heightUm: 'n/a', role: 'PDN top stripes (0.288 µm width, 5.4 µm pitch, 0.513 µm offset)', colorHexLight: 0x115e59, colorHexDark: 0x14b8a6 },
  ],
};

export function getDesignSpecForScenario(id: DieScenarioId): DesignArchitectureSpec {
  if (id === 'drt_0305' || id === 'drt_0073') {
    return SATTVA_SRAM_SPEC;
  }
  return NANGATE_MACRO_SPEC;
}
