export type BoothState = 'idle' | 'countdown' | 'capturing' | 'complete';

export interface Layout {
  id: string;
  label: string;
  rows: number;
  cols: number;
  icon: string;
  description: string;
}

export interface FilterOption {
  id: string;
  label: string;
  cssClass: string;
  preview: string;
}

export interface FrameOption {
  id: string;
  label: string;
  color: string;
  borderStyle: string;
  emoji?: string;
}

export interface CapturedSlot {
  id: string;
  index: number;
  imageData: string | null;
}

export interface AspectRatio {
  id: string;
  label: string;
  width: number;
  height: number;
}