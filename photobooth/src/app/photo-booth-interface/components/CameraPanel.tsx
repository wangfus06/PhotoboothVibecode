'use client';

import React, { RefObject } from 'react';
import { FilterOption, CapturedSlot, BoothState, AspectRatio } from './types';

interface CameraPanelProps {
  videoRef: RefObject<HTMLVideoElement>;
  selectedFilter: FilterOption;
  isMirrored: boolean;
  boothState: BoothState;
  countdownValue: number;
  isFlashing: boolean;
  cameraReady: boolean;
  cameraError: string | null;
  onRetryCamera: () => void;
  onCapture: () => void;
  onStartSequence: () => void;
  onReset: () => void;
  allSlotsFilled: boolean;
  activeSlotIndex: number;
  totalSlots: number;
  isManualMode: boolean;
  retakeSlotIndex: number | null;
  capturedSlots: CapturedSlot[];
  selectedAspectRatio: AspectRatio;
}

const filterStyleMap: Record<string, React.CSSProperties> = {
  'filter-none': {},
  'filter-grayscale': { filter: 'grayscale(100%)' },
  'filter-sepia': { filter: 'sepia(80%)' },
  'filter-warm': { filter: 'saturate(130%) hue-rotate(-10deg) brightness(1.05)' },
  'filter-cool': { filter: 'saturate(110%) hue-rotate(20deg) brightness(1.02)' },
  'filter-vintage': { filter: 'sepia(40%) contrast(90%) brightness(95%) saturate(85%)' },
  'filter-fade': { filter: 'brightness(110%) contrast(85%) saturate(80%)' },
  'filter-vivid': { filter: 'saturate(160%) contrast(110%)' },
  'filter-soft': { filter: 'brightness(105%) contrast(90%)' },
};

export default function CameraPanel({
  videoRef,
  selectedFilter,
  isMirrored,
  boothState,
  countdownValue,
  isFlashing,
  cameraReady,
  cameraError,
  onRetryCamera,
  onCapture,
  onStartSequence,
  onReset,
  allSlotsFilled,
  activeSlotIndex,
  totalSlots,
  isManualMode,
  retakeSlotIndex,
  capturedSlots,
  selectedAspectRatio,
}: CameraPanelProps) {
  const filledCount = capturedSlots.filter(s => s.imageData !== null).length;
  const isCountingDown = boothState === 'countdown';
  const isCapturing = boothState === 'capturing';
  const isComplete = boothState === 'complete';
  const isBusy = isCountingDown || isCapturing;

  const aspectPaddingTop = `${(selectedAspectRatio.height / selectedAspectRatio.width) * 100}%`;

  const getButtonLabel = () => {
    if (isCapturing) return 'Đang chụp...';
    if (isCountingDown) return `Đang đếm ngược... ${countdownValue}s`;
    if (retakeSlotIndex !== null) return `Chụp lại ảnh ${retakeSlotIndex + 1}`;
    if (allSlotsFilled) return 'Chụp lại từ đầu';
    if (filledCount === 0) return isManualMode ? 'Chụp ảnh 1' : 'Bắt đầu chụp';
    return isManualMode ? `Chụp ảnh ${activeSlotIndex + 1}` : `Tiếp tục (${filledCount}/${totalSlots})`;
  };

  return (
    <div className="panel-card flex flex-col h-full overflow-hidden">
      {/* Progress indicator */}
      <div className="px-4 pt-4 pb-2 flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-pink-400">
            {isComplete
              ? '✨ Hoàn thành!'
              : retakeSlotIndex !== null
              ? `Chụp lại ảnh ${retakeSlotIndex + 1}`
              : `Ảnh ${Math.min(filledCount + 1, totalSlots)} / ${totalSlots}`}
          </span>
          <span className="text-xs text-pink-300 font-medium">
            {filledCount}/{totalSlots} đã chụp
          </span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: totalSlots }, (_, i) => (
            <div
              key={`progress-${i}`}
              className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                capturedSlots[i]?.imageData
                  ? 'bg-rose-400'
                  : i === activeSlotIndex && !isComplete
                  ? 'bg-pink-300 animate-pulse' :'bg-pink-100'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Camera viewport */}
      <div className="flex-1 flex items-center justify-center mx-4 mb-3 min-h-0">
        <div
          className="relative rounded-2xl overflow-hidden bg-pink-50"
          style={{
            aspectRatio: `${selectedAspectRatio.width} / ${selectedAspectRatio.height}`,
            height: '100%',
            width: 'auto',
            maxWidth: '100%',
          }}
        >
        {cameraError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
            <div className="w-16 h-16 rounded-full bg-rose-100 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
            </div>
            <p className="text-sm text-rose-400 font-medium text-center">{cameraError}</p>
            <button
              onClick={onRetryCamera}
              className="btn-primary px-5 py-2 text-sm"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <>
            {/* Video element */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
              style={{
                transform: isMirrored ? 'scaleX(-1)' : 'none',
                ...(filterStyleMap[selectedFilter.cssClass] || {}),
              }}
            />

            {/* Filter label overlay */}
            {selectedFilter.id !== 'filter-none' && (
              <div className="absolute top-3 left-3 bg-black/30 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                {selectedFilter.label}
              </div>
            )}

            {/* Mirror indicator */}
            {isMirrored && (
              <div className="absolute top-3 right-3 bg-black/30 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3"/><path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/></svg>
                Lật
              </div>
            )}

            {/* Countdown overlay */}
            {isCountingDown && countdownValue > 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  {/* Ripple rings */}
                  <div className="absolute w-40 h-40 rounded-full border-4 border-white/30 animate-ping" />
                  <div className="absolute w-28 h-28 rounded-full border-4 border-white/50 animate-ping" style={{ animationDelay: '0.2s' }} />
                  {/* Number */}
                  <div className="w-24 h-24 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-xl countdown-ring">
                    <span className="text-5xl font-black text-rose-500 tabular-nums leading-none">
                      {countdownValue}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Flash overlay */}
            {isFlashing && (
              <div className="absolute inset-0 bg-white flash-overlay pointer-events-none" />
            )}

            {/* Complete overlay */}
            {isComplete && (
              <div className="absolute inset-0 bg-rose-500/20 backdrop-blur-sm flex items-center justify-center">
                <div className="bg-white rounded-3xl p-6 shadow-xl text-center">
                  <div className="text-4xl mb-2">🎉</div>
                  <p className="text-rose-500 font-bold text-lg">Xong rồi!</p>
                  <p className="text-pink-400 text-sm mt-1">Xem preview bên phải</p>
                </div>
              </div>
            )}

            {/* Not ready overlay */}
            {!cameraReady && !cameraError && (
              <div className="absolute inset-0 bg-pink-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-4 border-rose-200 border-t-rose-400 animate-spin" />
                  <p className="text-pink-400 text-sm font-medium">Đang khởi động camera...</p>
                </div>
              </div>
            )}

            {/* Viewfinder corners */}
            {cameraReady && !isComplete && (
              <>
                <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-white/60 rounded-tl-lg" />
                <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-white/60 rounded-tr-lg" />
                <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-white/60 rounded-bl-lg" />
                <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-white/60 rounded-br-lg" />
              </>
            )}
          </>
        )}
        </div>
      </div>

      {/* Controls */}
      <div className="px-4 pb-4 flex-shrink-0 flex gap-2">
        {/* Reset button */}
        <button
          onClick={onReset}
          disabled={isBusy}
          className={`p-3 rounded-2xl border-2 border-pink-100 bg-white transition-all duration-150 active:scale-95 ${
            isBusy ? 'opacity-40 cursor-not-allowed' : 'hover:bg-pink-50 hover:border-pink-200'
          }`}
          title="Chụp lại từ đầu"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.1"/>
          </svg>
        </button>

        {/* Main capture button */}
        <button
          onClick={isComplete ? onReset : isManualMode ? () => onCapture() : () => onStartSequence()}
          disabled={isBusy || !cameraReady}
          className={`flex-1 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 active:scale-95 shadow-sm ${
            isBusy || !cameraReady
              ? 'bg-pink-200 text-pink-400 cursor-not-allowed shadow-none'
              : isComplete
              ? 'bg-gradient-to-r from-rose-400 to-pink-500 text-white hover:from-rose-500 hover:to-pink-600' :'bg-gradient-to-r from-rose-400 to-pink-500 text-white hover:from-rose-500 hover:to-pink-600'
          }`}
        >
          {isCapturing ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Đang chụp...
            </>
          ) : isCountingDown ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Đang đếm... {countdownValue}s
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              {getButtonLabel()}
            </>
          )}
        </button>
      </div>
    </div>
  );
}