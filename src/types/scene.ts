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
 * إحداثيات الغرفة المعمارية الدقيقة بالمتر (Y للأعلى)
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
    label: 'المنظور المرجعي الأصلي',
    shortLabel: 'المرجعي',
    position: [0.1, 1.34, 4.12],
    target: [0.06, 1.18, -1.0],
    fov: 45,
    description: 'يطابق زاوية التصوير والعدسة في الصورة الأصلية.',
  },
  {
    id: 'front',
    label: 'المنظر الأمامي',
    shortLabel: 'الأمامي',
    position: [0.0, 1.38, 3.65],
    target: [0.0, 1.22, -2.5],
    fov: 48,
    description: 'زاوية متماثلة مواجهة للنافذة والستائر.',
  },
  {
    id: 'left',
    label: 'الجدار الأيسر',
    shortLabel: 'اليسار',
    position: [1.55, 1.38, -0.85],
    target: [-2.15, 1.28, -1.05],
    fov: 52,
    description: 'مواجهة للوحات النباتية الثلاث والأريكة.',
  },
  {
    id: 'right',
    label: 'الجدار الأيمن',
    shortLabel: 'اليمين',
    position: [-1.45, 1.36, -0.65],
    target: [2.15, 1.22, -0.68],
    fov: 52,
    description: 'مواجهة لجدار التلفاز الرخامي والألواح الخشبية.',
  },
  {
    id: 'tv-closeup',
    label: 'تفاصيل جدار التلفاز',
    shortLabel: 'التلفاز',
    position: [-0.45, 1.24, 0.25],
    target: [2.05, 1.18, -0.58],
    fov: 44,
    description: 'لقطة قريبة للوحة الرخام والخزانة المعلقة والأرفف المضيئة.',
  },
  {
    id: 'sofa-closeup',
    label: 'تفاصيل الأريكة والطاولة',
    shortLabel: 'الأريكة',
    position: [1.35, 1.22, 1.25],
    target: [-1.15, 0.62, -1.35],
    fov: 45,
    description: 'لقطة قريبة للوسائد ونسيج القماش وطاولة القهوة الرخامية.',
  },
  {
    id: 'ceiling',
    label: 'منظور السقف والثريا',
    shortLabel: 'السقف',
    position: [0.05, 1.05, 1.65],
    target: [0.0, 2.55, -0.65],
    fov: 56,
    description: 'عرض للسقف الجبسي الغائر والإضاءة المخفية والثريا الحلقية.',
  },
  {
    id: 'top',
    label: 'المسقط العلوي',
    shortLabel: 'علوي',
    position: [0.0, 7.6, -0.35],
    target: [0.0, 0.0, -0.35],
    fov: 45,
    cutawayCeiling: true,
    description: 'مخطط علوي شامل لتوزيع الأثاث في الغرفة.',
  },
  {
    id: 'complete',
    label: 'الغرفة بالكامل',
    shortLabel: 'شامل',
    position: [1.82, 2.48, 4.15],
    target: [-0.3, 0.95, -0.95],
    fov: 60,
    cutawayCeiling: false,
    description: 'زاوية علوية واسعة تُظهر كامل تفاصيل الغرفة.',
  },
];
