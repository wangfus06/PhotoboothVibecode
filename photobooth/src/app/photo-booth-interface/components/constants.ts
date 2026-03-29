import { Layout, FilterOption, FrameOption, AspectRatio } from './types';

export const ASPECT_RATIOS: AspectRatio[] = [
  { id: 'ratio-3-2', label: '3:2', width: 3, height: 2 },
  { id: 'ratio-4-3', label: '4:3', width: 4, height: 3 },
  { id: 'ratio-1-1', label: '1:1', width: 1, height: 1 },
];

export const LAYOUTS: Layout[] = [
  {
    id: 'layout-1x4',
    label: '1×4 Dọc',
    rows: 4,
    cols: 1,
    icon: '▬▬▬▬',
    description: '4 ảnh dọc thẳng hàng',
  },
  {
    id: 'layout-2x2',
    label: '2×2',
    rows: 2,
    cols: 2,
    icon: '⊞',
    description: '4 ảnh dạng lưới vuông',
  },
  {
    id: 'layout-1x2-doc',
    label: '1×2 Dọc',
    rows: 2,
    cols: 1,
    icon: '▬▬',
    description: '2 ảnh xếp dọc',
  },
  {
    id: 'layout-1x2-ngang',
    label: '1×2 Ngang',
    rows: 1,
    cols: 2,
    icon: '▭▭',
    description: '2 ảnh xếp ngang',
  },
  {
    id: 'layout-2x3',
    label: '2×3',
    rows: 3,
    cols: 2,
    icon: '⊟',
    description: '6 ảnh dạng lưới 2 cột',
  },
  {
    id: 'layout-1x3',
    label: '1×3 Dọc',
    rows: 3,
    cols: 1,
    icon: '▬▬▬',
    description: '3 ảnh xếp dọc',
  },
];

export const FILTERS: FilterOption[] = [
  {
    id: 'filter-none',
    label: 'Tự nhiên',
    cssClass: 'filter-none',
    preview: 'linear-gradient(135deg, #ffd6e0, #ffb3c6)',
  },
  {
    id: 'filter-grayscale',
    label: 'Đen trắng',
    cssClass: 'filter-grayscale',
    preview: 'linear-gradient(135deg, #e0e0e0, #a0a0a0)',
  },
  {
    id: 'filter-sepia',
    label: 'Cổ điển',
    cssClass: 'filter-sepia',
    preview: 'linear-gradient(135deg, #d4a574, #b8860b)',
  },
  {
    id: 'filter-warm',
    label: 'Ấm áp',
    cssClass: 'filter-warm',
    preview: 'linear-gradient(135deg, #ffb347, #ff6b6b)',
  },
  {
    id: 'filter-cool',
    label: 'Mát lạnh',
    cssClass: 'filter-cool',
    preview: 'linear-gradient(135deg, #74b9ff, #a29bfe)',
  },
  {
    id: 'filter-vintage',
    label: 'Vintage',
    cssClass: 'filter-vintage',
    preview: 'linear-gradient(135deg, #c9a96e, #8b6914)',
  },
  {
    id: 'filter-fade',
    label: 'Fade',
    cssClass: 'filter-fade',
    preview: 'linear-gradient(135deg, #f8d7da, #d4a5a5)',
  },
  {
    id: 'filter-vivid',
    label: 'Rực rỡ',
    cssClass: 'filter-vivid',
    preview: 'linear-gradient(135deg, #fd79a8, #6c5ce7)',
  },
  {
    id: 'filter-soft',
    label: 'Mềm mại',
    cssClass: 'filter-soft',
    preview: 'linear-gradient(135deg, #ffeaa7, #fab1d3)',
  },
];

export const FRAMES: FrameOption[] = [
  {
    id: 'frame-none',
    label: 'Không khung',
    color: 'transparent',
    borderStyle: 'none',
  },
  {
    id: 'frame-white',
    label: 'Trắng tinh',
    color: '#ffffff',
    borderStyle: 'solid',
    emoji: '🤍',
  },
  {
    id: 'frame-pink',
    label: 'Hồng pastel',
    color: '#fce7f3',
    borderStyle: 'solid',
    emoji: '🌸',
  },
  {
    id: 'frame-rose',
    label: 'Hồng đậm',
    color: '#fb7185',
    borderStyle: 'solid',
    emoji: '🌹',
  },
  {
    id: 'frame-lilac',
    label: 'Tím nhạt',
    color: '#e9d5ff',
    borderStyle: 'solid',
    emoji: '💜',
  },
  {
    id: 'frame-mint',
    label: 'Xanh bạc hà',
    color: '#d1fae5',
    borderStyle: 'solid',
    emoji: '🌿',
  },
  {
    id: 'frame-gold',
    label: 'Vàng gold',
    color: '#fde68a',
    borderStyle: 'solid',
    emoji: '✨',
  },
  {
    id: 'frame-black',
    label: 'Đen cổ điển',
    color: '#1a1a2e',
    borderStyle: 'solid',
    emoji: '🖤',
  },
];