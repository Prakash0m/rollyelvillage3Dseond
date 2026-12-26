export type CameraPresetId =
  | 'reference'
  | 'front'
  | 'left'
  | 'right'
  | 'tv-closeup'
  | 'sofa-closeup'
  | 'ceiling'
  | 'top'
  | 'complete';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  cutawayCeiling?: boolean;
  description: string;
}

export interface InspectableItemInfo {
  id: string;
  name: string;
  category: string;
  dimensions: string;
  materials: string[];
  description: string;
  focusPosition: [number, number, number];
  focusTarget: [number, number, number];
}

export interface SceneVisibility {
  furniture: boolean;
  decor: boolean;
  lighting: boolean;
}

export interface SelectableMeshProps {
  selectedId: string | null;
  onSelect: (item: InspectableItemInfo) => void;
  inspectionEnabled: boolean;
}

/**
 * Exact architectural room coordinates (meters, Y = up):
 * Width X: -2.15 to +2.15 (4.30 m)
 * Height Y: 0.00 to 2.90 (2.72 m soffit, 2.90 m tray ceiling)
 * Depth Z: -2.80 (window back wall) to +4.65 (entry front wall)
 */
export const ROOM_BOUNDS = {
  width: 4.3,
  halfWidth: 2.15,
  height: 2.9,
  soffitHeight: 2.72,
  backZ: -2.8,
  frontZ: 4.65,
  wallThickness: 0.18,
} as const;

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'reference',
    label: 'Original Reference View',
    shortLabel: 'Reference',
    position: [0.1, 1.34, 4.12],
    target: [0.06, 1.18, -1.0],
    fov: 45,
    description: 'Matches the original photograph framing and focal length.',
  },
  {
    id: 'front',
    label: 'Front View',
    shortLabel: 'Front',
    position: [0.0, 1.38, 3.65],
    target: [0.0, 1.22, -2.5],
    fov: 48,
    description: 'Symmetrical axial view facing the window and curtains.',
  },
  {
    id: 'left',
    label: 'Left View',
    shortLabel: 'Left Wall',
    position: [1.55, 1.38, -0.85],
    target: [-2.15, 1.28, -1.05],
    fov: 52,
    description: 'Facing the three botanical paintings and L-shaped sofa.',
  },
  {
    id: 'right',
    label: 'Right View',
    shortLabel: 'Right Wall',
    position: [-1.45, 1.36, -0.65],
    target: [2.15, 1.22, -0.68],
    fov: 52,
    description: 'Facing the complete TV feature wall, marble panel, and slats.',
  },
  {
    id: 'tv-closeup',
    label: 'TV Wall Close-up',
    shortLabel: 'TV Wall',
    position: [-0.45, 1.24, 0.25],
    target: [2.05, 1.18, -0.58],
    fov: 44,
    description: 'Detailed view of the marble panel, floating cabinet, and shelves.',
  },
  {
    id: 'sofa-closeup',
    label: 'Sofa Close-up',
    shortLabel: 'Sofa',
    position: [1.35, 1.22, 1.25],
    target: [-1.15, 0.62, -1.35],
    fov: 45,
    description: 'Close-up of sectional cushions, fabric weave, and coffee table.',
  },
  {
    id: 'ceiling',
    label: 'Ceiling View',
    shortLabel: 'Ceiling',
    position: [0.05, 1.05, 1.65],
    target: [0.0, 2.55, -0.65],
    fov: 56,
    description: 'Upward view of the recessed tray ceiling, LED cove, and chandelier.',
  },
  {
    id: 'top',
    label: 'Top View',
    shortLabel: 'Top Plan',
    position: [0.0, 7.6, -0.35],
    target: [0.0, 0.0, -0.35],
    fov: 45,
    cutawayCeiling: true,
    description: 'Architectural plan view of the complete room layout.',
  },
  {
    id: 'complete',
    label: 'Complete Room View',
    shortLabel: 'Complete',
    position: [1.82, 2.48, 4.15],
    target: [-0.3, 0.95, -0.95],
    fov: 60,
    cutawayCeiling: false,
    description: 'Elevated wide-angle corner view of the complete living room.',
  },
];
