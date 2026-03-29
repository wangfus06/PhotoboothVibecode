'use client';

import React from 'react';
import { Layout, FilterOption, FrameOption, AspectRatio } from './types';

interface LeftPanelProps {
  layouts: Layout[];
  selectedLayout: Layout;
  onLayoutChange: (layout: Layout) => void;
  filters: FilterOption[];
  selectedFilter: FilterOption;
  onFilterChange: (filter: FilterOption) => void;
  frames: FrameOption[];
  selectedFrame: FrameOption;
  onFrameChange: (frame: FrameOption) => void;
  countdownSeconds: number;
  onCountdownChange: (seconds: number) => void;
  isManualMode: boolean;
  onManualModeChange: (manual: boolean) => void;
  isMirrored: boolean;
  onMirrorChange: (mirrored: boolean) => void;
  aspectRatios: AspectRatio[];
  selectedAspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
}

const COUNTDOWN_OPTIONS = [3, 5, 10];

const LayoutIcon = ({ rows, cols, active }: { rows: number; cols: number; active: boolean }) => {
  const cells = Array.from({ length: rows * cols }, (_, i) => i);
  return (
    <div
      className="grid gap-0.5"
      style={{
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        width: 32,
        height: 32,
      }}
    >
      {cells.map((_, i) => (
        <div
          key={`cell-${i}`}
          className={`rounded-sm transition-colors ${active ? 'bg-rose-400' : 'bg-pink-200'}`}
        />
      ))}
    </div>
  );
};

export default function LeftPanel({
  layouts,
  selectedLayout,
  onLayoutChange,
  filters,
  selectedFilter,
  onFilterChange,
  frames,
  selectedFrame,
  onFrameChange,
  countdownSeconds,
  onCountdownChange,
  isManualMode,
  onManualModeChange,
  isMirrored,
  onMirrorChange,
  aspectRatios,
  selectedAspectRatio,
  onAspectRatioChange,
}: LeftPanelProps) {
  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Layout Selector */}
      <div className="panel-card p-4">
        <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 mb-3 flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          Layout ảnh
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {layouts.map((layout) => {
            const isActive = selectedLayout.id === layout.id;
            return (
              <button
                key={layout.id}
                onClick={() => onLayoutChange(layout)}
                className={`flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'border-rose-400 bg-rose-50 shadow-sm shadow-rose-100'
                    : 'border-pink-100 bg-white hover:border-pink-200 hover:bg-pink-50'
                }`}
              >
                <LayoutIcon rows={layout.rows} cols={layout.cols} active={isActive} />
                <span className={`text-xs font-semibold leading-tight text-center ${isActive ? 'text-rose-500' : 'text-pink-400'}`}>
                  {layout.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Capture Mode */}
      <div className="panel-card p-4">
        <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 mb-3 flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Chế độ chụp
        </h3>

        {/* Manual / Auto toggle */}
        <div className="flex items-center gap-2 p-1 bg-pink-50 rounded-2xl mb-3">
          <button
            onClick={() => onManualModeChange(false)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all duration-150 ${
              !isManualMode ? 'bg-white text-rose-500 shadow-sm' : 'text-pink-400 hover:text-rose-400'
            }`}
          >
            ⏱ Đếm ngược
          </button>
          <button
            onClick={() => onManualModeChange(true)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-xl transition-all duration-150 ${
              isManualMode ? 'bg-white text-rose-500 shadow-sm' : 'text-pink-400 hover:text-rose-400'
            }`}
          >
            👆 Thủ công
          </button>
        </div>

        {/* Countdown options */}
        {!isManualMode && (
          <div>
            <p className="text-xs text-pink-400 mb-2 font-medium">Thời gian đếm ngược</p>
            <div className="flex gap-2">
              {COUNTDOWN_OPTIONS.map((sec) => (
                <button
                  key={`countdown-${sec}`}
                  onClick={() => onCountdownChange(sec)}
                  className={`flex-1 py-2 text-sm font-bold rounded-xl border-2 transition-all duration-150 active:scale-95 ${
                    countdownSeconds === sec
                      ? 'border-rose-400 bg-rose-50 text-rose-500' :'border-pink-100 bg-white text-pink-400 hover:border-pink-200'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        )}

        {isManualMode && (
          <p className="text-xs text-pink-300 text-center py-1">
            Nhấn nút chụp để chụp ngay
          </p>
        )}
      </div>

      {/* Camera Controls */}
      <div className="panel-card p-4">
        <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 mb-3 flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          Camera
        </h3>

        {/* Aspect Ratio */}
        <p className="text-xs text-pink-400 mb-2 font-medium">Tỉ lệ khung hình</p>
        <div className="flex gap-2 mb-3">
          {aspectRatios.map((ratio) => {
            const isActive = selectedAspectRatio.id === ratio.id;
            return (
              <button
                key={ratio.id}
                onClick={() => onAspectRatioChange(ratio)}
                className={`flex-1 py-2 text-sm font-bold rounded-xl border-2 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'border-rose-400 bg-rose-50 text-rose-500' :'border-pink-100 bg-white text-pink-400 hover:border-pink-200'
                }`}
              >
                {ratio.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onMirrorChange(!isMirrored)}
          className={`w-full py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150 active:scale-95 border-2 ${
            isMirrored
              ? 'border-rose-400 bg-rose-50 text-rose-500' :'border-pink-100 bg-white text-pink-400 hover:border-pink-200'
          }`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/><path d="M12 20v2"/><path d="M12 14v2"/><path d="M12 8v2"/><path d="M12 2v2"/></svg>
          {isMirrored ? 'Lật gương: Bật' : 'Lật gương: Tắt'}
        </button>
      </div>

      {/* Filter Selector */}
      <div className="panel-card p-4">
        <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 mb-3 flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          Bộ lọc màu
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {filters.map((filter) => {
            const isActive = selectedFilter.id === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'border-rose-400 shadow-sm shadow-rose-100'
                    : 'border-transparent hover:border-pink-200'
                }`}
                title={filter.label}
              >
                <div
                  className="w-full h-8 rounded-lg"
                  style={{ background: filter.preview }}
                />
                <span className={`text-xs font-medium leading-tight text-center ${isActive ? 'text-rose-500' : 'text-pink-400'}`}>
                  {filter.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Frame Selector */}
      <div className="panel-card p-4">
        <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 mb-3 flex items-center gap-1.5">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><rect x="7" y="7" width="10" height="10" rx="1" ry="1"/></svg>
          Khung ảnh
        </h3>
        <div className="grid grid-cols-4 gap-1.5">
          {frames.map((frame) => {
            const isActive = selectedFrame.id === frame.id;
            return (
              <button
                key={frame.id}
                onClick={() => onFrameChange(frame)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all duration-150 active:scale-95 ${
                  isActive
                    ? 'border-rose-400 shadow-sm shadow-rose-100'
                    : 'border-transparent hover:border-pink-200'
                }`}
                title={frame.label}
              >
                <div
                  className="w-8 h-8 rounded-lg border-2 flex items-center justify-center"
                  style={{
                    backgroundColor: frame.color === 'transparent' ? '#f9fafb' : frame.color,
                    borderColor: frame.color === 'transparent' ? '#e5e7eb' : frame.color,
                  }}
                >
                  {frame.id === 'frame-none' ? (
                    <span className="text-gray-300 text-xs">✕</span>
                  ) : (
                    <span className="text-xs">{frame.emoji}</span>
                  )}
                </div>
                <span className={`text-xs font-medium leading-tight text-center line-clamp-1 ${isActive ? 'text-rose-500' : 'text-pink-400'}`}>
                  {frame.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}