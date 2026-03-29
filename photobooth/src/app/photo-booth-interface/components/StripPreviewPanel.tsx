'use client';

import React, { useRef, useCallback, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CapturedSlot, Layout, FilterOption, FrameOption, BoothState } from './types';

interface StripPreviewPanelProps {
  capturedSlots: CapturedSlot[];
  selectedLayout: Layout;
  selectedFilter: FilterOption;
  selectedFrame: FrameOption;
  boothState: BoothState;
  activeSlotIndex: number;
  onRetake: (slotIndex: number) => void;
  onReset: () => void;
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

const CLOUD_NAME = 'dqbi4wztz';
const UPLOAD_PRESET = 'photobooth';

async function uploadToCloudinary(dataUrl: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', dataUrl);
  formData.append('upload_preset', UPLOAD_PRESET);
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  return data.secure_url;
}

export default function StripPreviewPanel({
  capturedSlots,
  selectedLayout,
  selectedFilter,
  selectedFrame,
  boothState,
  activeSlotIndex,
  onRetake,
  onReset,
}: StripPreviewPanelProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [cloudinaryUrl, setCloudinaryUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filledCount = capturedSlots.filter(s => s.imageData !== null).length;
  const totalSlots = selectedLayout.rows * selectedLayout.cols;
  const allFilled = filledCount === totalSlots;
  const isBusy = boothState === 'countdown' || boothState === 'capturing';

  const frameColor = selectedFrame.id === 'frame-none' ? null : selectedFrame.color;
  const filterStyle = filterStyleMap[selectedFilter.cssClass] || {};

  const buildStripCanvas = useCallback(async (): Promise<string | null> => {
    const SLOT_W = 400;
    const SLOT_H = 300;
    const PADDING = frameColor ? 20 : 8;
    const GAP = 8;
    const FRAME_PAD = frameColor ? 16 : 0;

    const cols = selectedLayout.cols;
    const rows = selectedLayout.rows;

    const totalW = cols * SLOT_W + (cols - 1) * GAP + 2 * PADDING + 2 * FRAME_PAD;
    const totalH = rows * SLOT_H + (rows - 1) * GAP + 2 * PADDING + 2 * FRAME_PAD;

    const canvas = document.createElement('canvas');
    canvas.width = totalW;
    canvas.height = totalH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (frameColor && frameColor !== 'transparent') {
      ctx.fillStyle = frameColor;
      ctx.fillRect(0, 0, totalW, totalH);
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, totalW, totalH);
    }

    const loadImage = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    for (let i = 0; i < capturedSlots.length; i++) {
      const slot = capturedSlots[i];
      if (!slot.imageData) continue;

      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = PADDING + FRAME_PAD + col * (SLOT_W + GAP);
      const y = PADDING + FRAME_PAD + row * (SLOT_H + GAP);

      const img = await loadImage(slot.imageData);

      const tmpCanvas = document.createElement('canvas');
      tmpCanvas.width = SLOT_W;
      tmpCanvas.height = SLOT_H;
      const tmpCtx = tmpCanvas.getContext('2d');
      if (tmpCtx) {
        if (selectedFilter.cssClass !== 'filter-none') {
          const filterStr = (filterStyle.filter as string) || '';
          tmpCtx.filter = filterStr;
        }
        tmpCtx.drawImage(img, 0, 0, SLOT_W, SLOT_H);
      }

      ctx.drawImage(tmpCanvas, x, y, SLOT_W, SLOT_H);
    }

    ctx.fillStyle = frameColor && frameColor !== 'transparent' ? 'rgba(255,255,255,0.5)' : 'rgba(251,113,133,0.4)';
    ctx.font = 'bold 18px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PhotoBooth 🌸', totalW / 2, totalH - 8);

    return canvas.toDataURL('image/jpeg', 0.95);
  }, [capturedSlots, selectedLayout, selectedFilter, selectedFrame, frameColor, filterStyle]);

  const handleUploadAndQR = useCallback(async () => {
    if (!allFilled || isUploading) return;
    setIsUploading(true);
    setUploadError(null);
    setCloudinaryUrl(null);

    try {
      const dataUrl = await buildStripCanvas();
      if (!dataUrl) throw new Error('Không thể tạo ảnh');
      const url = await uploadToCloudinary(dataUrl);
      setCloudinaryUrl(url);
    } catch {
      setUploadError('Upload thất bại. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
    }
  }, [allFilled, isUploading, buildStripCanvas]);

  const handleDownload = useCallback(async () => {
    if (!allFilled || isDownloading) return;
    setIsDownloading(true);

    try {
      const dataUrl = await buildStripCanvas();
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `photobooth-${Date.now()}.jpg`;
      a.click();
    } catch {
      // silently fail
    } finally {
      setIsDownloading(false);
    }
  }, [allFilled, isDownloading, buildStripCanvas]);

  return (
    <div className="flex flex-col gap-3 pb-4">
      {/* Header */}
      <div className="panel-card p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-700 uppercase tracking-widest text-rose-400 flex items-center gap-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
            Xem trước
          </h3>
          <span className="text-xs text-pink-400 font-semibold bg-pink-50 px-2 py-0.5 rounded-full">
            {filledCount}/{totalSlots}
          </span>
        </div>
      </div>

      {/* Strip preview */}
      <div
        ref={stripRef}
        className="panel-card overflow-hidden"
        style={{
          padding: frameColor && frameColor !== 'transparent' ? '12px' : '12px',
          backgroundColor: frameColor && frameColor !== 'transparent' ? frameColor : undefined,
        }}
      >
        {filledCount === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f9a8d4" strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </div>
            <p className="text-sm text-pink-300 text-center font-medium">
              Chưa có ảnh nào<br />
              <span className="text-xs text-pink-200">Bắt đầu chụp để xem preview</span>
            </p>
          </div>
        ) : (
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${selectedLayout.cols}, 1fr)`,
              gridTemplateRows: `repeat(${selectedLayout.rows}, auto)`,
            }}
          >
            {capturedSlots.map((slot, i) => {
              const isActive = i === activeSlotIndex && boothState !== 'complete';
              const isCaptured = !!slot.imageData;

              return (
                <div
                  key={slot.id}
                  className={`relative rounded-xl overflow-hidden group transition-all duration-200 ${
                    isCaptured ? 'slot-captured' : ''
                  }`}
                  style={{ aspectRatio: '4/3' }}
                >
                  {isCaptured && slot.imageData ? (
                    <>
                      <img
                        src={slot.imageData}
                        alt={`Ảnh ${i + 1} trong bộ ảnh photobooth`}
                        className="w-full h-full object-cover"
                        style={filterStyle}
                      />
                      {!isBusy && (
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-200 flex items-center justify-center">
                          <button
                            onClick={() => onRetake(i)}
                            className="opacity-0 group-hover:opacity-100 transition-all duration-150 bg-white/90 hover:bg-white text-rose-500 text-xs font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1 shadow-md active:scale-95"
                          >
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.1"/></svg>
                            Chụp lại
                          </button>
                        </div>
                      )}
                      <div className="absolute top-1 left-1 w-5 h-5 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center">
                        <span className="text-white text-xs font-bold leading-none">{i + 1}</span>
                      </div>
                    </>
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center rounded-xl ${
                        isActive
                          ? 'bg-rose-100 border-2 border-dashed border-rose-300' :'bg-pink-50 border-2 border-dashed border-pink-200'
                      }`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        {isActive && (boothState === 'countdown' || boothState === 'capturing') ? (
                          <div className="w-5 h-5 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" />
                        ) : (
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={isActive ? '#fb7185' : '#f9a8d4'} strokeWidth="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        )}
                        <span className={`text-xs font-semibold ${isActive ? 'text-rose-400' : 'text-pink-300'}`}>
                          {i + 1}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {selectedFrame.id !== 'frame-none' && filledCount > 0 && (
          <div className="text-center mt-2">
            <span className="text-xs font-semibold" style={{
              color: selectedFrame.color === '#1a1a2e' ? '#ffffff' : '#6b7280',
            }}>
              {selectedFrame.emoji} PhotoBooth
            </span>
          </div>
        )}
      </div>

      {/* Complete section */}
      {allFilled && (
        <div className="panel-card p-4 border-rose-100 bg-gradient-to-br from-rose-50 to-pink-50">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center">
              <span className="text-base">🎉</span>
            </div>
            <div>
              <p className="text-sm font-bold text-rose-500">Hoàn thành!</p>
              <p className="text-xs text-pink-400">Tất cả ảnh đã được chụp</p>
            </div>
          </div>

          {/* QR Code section */}
          {cloudinaryUrl ? (
            <div className="flex flex-col items-center gap-3 mb-3 p-3 bg-white rounded-2xl border border-pink-100">
              <p className="text-xs font-semibold text-rose-500 text-center">
                📱 Quét QR để tải ảnh về điện thoại
              </p>
              <div className="p-2 bg-white rounded-xl shadow-sm border border-pink-100">
                <QRCodeSVG
                  value={cloudinaryUrl}
                  size={160}
                  bgColor="#ffffff"
                  fgColor="#e11d48"
                  level="M"
                />
              </div>
              <a
                href={cloudinaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-pink-400 underline underline-offset-2 break-all text-center max-w-full"
              >
                Mở link ảnh
              </a>
            </div>
          ) : (
            <button
              onClick={handleUploadAndQR}
              disabled={isUploading}
              className={`w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 active:scale-95 shadow-md mb-2 ${
                isUploading
                  ? 'bg-pink-200 text-pink-400 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-rose-400 to-pink-500 text-white hover:from-rose-500 hover:to-pink-600'
              }`}
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-pink-300 border-t-transparent animate-spin" />
                  Đang upload...
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 9h.01M15 9h.01M9 15h6"/></svg>
                  Tạo QR để tải ảnh
                </>
              )}
            </button>
          )}

          {uploadError && (
            <p className="text-xs text-red-400 text-center mb-2">{uploadError}</p>
          )}

          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className={`w-full py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150 active:scale-95 ${
              isDownloading
                ? 'text-pink-300 cursor-not-allowed' :'text-rose-400 hover:bg-rose-50'
            }`}
          >
            {isDownloading ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-pink-300 border-t-transparent animate-spin" />
                Đang tải...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Tải ảnh xuống máy
              </>
            )}
          </button>

          <button
            onClick={() => { setCloudinaryUrl(null); setUploadError(null); onReset(); }}
            className="w-full mt-1 py-2.5 rounded-2xl text-sm font-semibold text-rose-400 hover:bg-rose-50 transition-all duration-150 active:scale-95"
          >
            Chụp bộ mới
          </button>
        </div>
      )}

      {!allFilled && filledCount > 0 && (
        <div className="panel-card p-3 bg-pink-50/50">
          <p className="text-xs text-pink-400 text-center">
            💡 Di chuột vào ảnh để chụp lại từng ảnh riêng lẻ
          </p>
        </div>
      )}

      {filledCount === 0 && (
        <div className="panel-card p-3 bg-pink-50/50">
          <p className="text-xs text-pink-400 text-center">
            📸 Chọn layout và nhấn chụp để bắt đầu
          </p>
        </div>
      )}
    </div>
  );
}