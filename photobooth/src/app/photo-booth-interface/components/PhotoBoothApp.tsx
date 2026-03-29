'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import LeftPanel from './LeftPanel';
import CameraPanel from './CameraPanel';
import StripPreviewPanel from './StripPreviewPanel';
import { Layout, FilterOption, FrameOption, CapturedSlot, BoothState, AspectRatio } from './types';
import { LAYOUTS, FILTERS, FRAMES, ASPECT_RATIOS } from './constants';

export default function PhotoBoothApp() {
  const [selectedLayout, setSelectedLayout] = useState<Layout>(LAYOUTS[0]);
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>(FILTERS[0]);
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>(FRAMES[0]);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<AspectRatio>(ASPECT_RATIOS[0]);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3);
  const [isManualMode, setIsManualMode] = useState<boolean>(false);
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [boothState, setBoothState] = useState<BoothState>('idle');
  const [capturedSlots, setCapturedSlots] = useState<CapturedSlot[]>([]);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number>(0);
  const [countdownValue, setCountdownValue] = useState<number>(0);
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [retakeSlotIndex, setRetakeSlotIndex] = useState<number | null>(null);
  const [cameraReady, setCameraReady] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const retakeSlotIndexRef = useRef<number | null>(null);
  const activeSlotIndexRef = useRef<number>(0);
  const isSequenceRunningRef = useRef<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize slots when layout changes
  useEffect(() => {
    const totalSlots = selectedLayout.rows * selectedLayout.cols;
    setCapturedSlots(Array(totalSlots).fill(null).map((_, i) => ({
      id: `slot-${i}`,
      index: i,
      imageData: null,
    })));
    setActiveSlotIndex(0);
    setBoothState('idle');
    setRetakeSlotIndex(null);
  }, [selectedLayout]);

  // Start camera
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setCameraReady(true);
          setCameraError(null);
        };
      }
    } catch {
      setCameraError('Không thể truy cập camera. Vui lòng cho phép quyền truy cập camera.');
      setCameraReady(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
    }
  };

  const capturePhoto = useCallback((targetIndex: number): string | null => {
    if (!videoRef.current || !cameraReady) return null;
    const video = videoRef.current;

    const videoW = video.videoWidth || 640;
    const videoH = video.videoHeight || 480;

    // Compute crop to match selected aspect ratio
    const targetRatio = selectedAspectRatio.width / selectedAspectRatio.height;
    const videoRatio = videoW / videoH;

    let srcX = 0, srcY = 0, srcW = videoW, srcH = videoH;
    if (videoRatio > targetRatio) {
      // Video is wider than target — crop sides
      srcH = videoH;
      srcW = videoH * targetRatio;
      srcX = (videoW - srcW) / 2;
    } else if (videoRatio < targetRatio) {
      // Video is taller than target — crop top/bottom
      srcW = videoW;
      srcH = videoW / targetRatio;
      srcY = (videoH - srcH) / 2;
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(srcW);
    canvas.height = Math.round(srcH);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.drawImage(video, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height);
    }

    const imageData = canvas.toDataURL('image/jpeg', 0.92);

    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 400);

    setCapturedSlots(prev => {
      const updated = [...prev];
      updated[targetIndex] = {
        ...updated[targetIndex],
        imageData,
      };
      return updated;
    });

    return imageData;
  }, [videoRef, cameraReady, isMirrored, selectedAspectRatio]);

  const runCountdownThenCapture = useCallback((targetIndex: number, onDone: () => void) => {
    if (!cameraReady) return;

    if (isManualMode) {
      setBoothState('capturing');
      setTimeout(() => {
        capturePhoto(targetIndex);
        setBoothState('idle');
        onDone();
      }, 100);
      return;
    }

    setBoothState('countdown');
    setCountdownValue(countdownSeconds);

    let remaining = countdownSeconds;
    countdownIntervalRef.current = setInterval(() => {
      remaining -= 1;
      setCountdownValue(remaining);
      if (remaining <= 0) {
        clearInterval(countdownIntervalRef.current!);
        setBoothState('capturing');
        setTimeout(() => {
          capturePhoto(targetIndex);
          setBoothState('idle');
          onDone();
        }, 150);
      }
    }, 1000);
  }, [cameraReady, isManualMode, countdownSeconds, capturePhoto]);

  const startCountdown = useCallback((slotIndex?: number) => {
    if (!cameraReady) return;

    if (slotIndex !== undefined) {
      // Retake mode: capture single slot
      retakeSlotIndexRef.current = slotIndex;
      setRetakeSlotIndex(slotIndex);
      setActiveSlotIndex(slotIndex);
      activeSlotIndexRef.current = slotIndex;
      runCountdownThenCapture(slotIndex, () => {
        retakeSlotIndexRef.current = null;
        setRetakeSlotIndex(null);
        setBoothState('idle');
      });
    } else {
      // Manual single-shot mode
      const idx = activeSlotIndexRef.current;
      runCountdownThenCapture(idx, () => {
        const totalSlots = selectedLayout.rows * selectedLayout.cols;
        const nextIndex = idx + 1;
        if (nextIndex >= totalSlots) {
          setActiveSlotIndex(0);
          activeSlotIndexRef.current = 0;
          setBoothState('complete');
        } else {
          setActiveSlotIndex(nextIndex);
          activeSlotIndexRef.current = nextIndex;
          setBoothState('idle');
        }
      });
    }
  }, [cameraReady, runCountdownThenCapture, selectedLayout]);

  const startSequence = useCallback(() => {
    if (!cameraReady || boothState !== 'idle') return;
    if (isSequenceRunningRef.current) return;

    const totalSlots = selectedLayout.rows * selectedLayout.cols;
    const firstEmpty = capturedSlots.findIndex(s => s.imageData === null);

    if (firstEmpty === -1) {
      // All filled — reset
      setCapturedSlots(prev => prev.map(s => ({ ...s, imageData: null })));
      setActiveSlotIndex(0);
      activeSlotIndexRef.current = 0;
      setBoothState('idle');
      return;
    }

    isSequenceRunningRef.current = true;

    const captureNext = (index: number) => {
      if (index >= totalSlots) {
        isSequenceRunningRef.current = false;
        setActiveSlotIndex(0);
        activeSlotIndexRef.current = 0;
        setBoothState('complete');
        return;
      }

      setActiveSlotIndex(index);
      activeSlotIndexRef.current = index;

      runCountdownThenCapture(index, () => {
        const nextIndex = index + 1;
        if (nextIndex >= totalSlots) {
          isSequenceRunningRef.current = false;
          setActiveSlotIndex(0);
          activeSlotIndexRef.current = 0;
          setBoothState('complete');
        } else {
          // Small delay between shots
          setTimeout(() => captureNext(nextIndex), 600);
        }
      });
    };

    captureNext(firstEmpty);
  }, [cameraReady, boothState, selectedLayout, capturedSlots, runCountdownThenCapture]);

  const handleRetake = useCallback((slotIndex: number) => {
    if (boothState === 'countdown' || boothState === 'capturing') return;
    isSequenceRunningRef.current = false;
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    startCountdown(slotIndex);
  }, [boothState, startCountdown]);

  const handleReset = useCallback(() => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    isSequenceRunningRef.current = false;
    retakeSlotIndexRef.current = null;
    activeSlotIndexRef.current = 0;
    const totalSlots = selectedLayout.rows * selectedLayout.cols;
    setCapturedSlots(Array(totalSlots).fill(null).map((_, i) => ({
      id: `slot-${i}`,
      index: i,
      imageData: null,
    })));
    setActiveSlotIndex(0);
    setBoothState('idle');
    setRetakeSlotIndex(null);
    setCountdownValue(0);
  }, [selectedLayout]);

  const allSlotsFilled = capturedSlots.length > 0 && capturedSlots.every(s => s.imageData !== null);

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 flex flex-col font-jakarta">
      {/* Header */}
      <header className="flex-shrink-0 h-14 flex items-center justify-between px-6 border-b border-pink-100 bg-white/70 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center shadow-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
              <circle cx="12" cy="13" r="4"/>
            </svg>
          </div>
          <span className="font-bold text-lg text-rose-500 tracking-tight">PhotoBooth</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-pink-400 font-medium">
          <div className={`w-2 h-2 rounded-full ${cameraReady ? 'bg-emerald-400' : 'bg-rose-300'}`} />
          {cameraReady ? 'Camera sẵn sàng' : 'Đang kết nối...'}
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex gap-4 p-4 overflow-hidden min-h-0">
        {/* Left Panel */}
        <div className="w-64 flex-shrink-0 overflow-y-auto scrollbar-thin">
          <LeftPanel
            layouts={LAYOUTS}
            selectedLayout={selectedLayout}
            onLayoutChange={(l) => { setSelectedLayout(l); }}
            filters={FILTERS}
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
            frames={FRAMES}
            selectedFrame={selectedFrame}
            onFrameChange={setSelectedFrame}
            countdownSeconds={countdownSeconds}
            onCountdownChange={setCountdownSeconds}
            isManualMode={isManualMode}
            onManualModeChange={setIsManualMode}
            isMirrored={isMirrored}
            onMirrorChange={setIsMirrored}
            aspectRatios={ASPECT_RATIOS}
            selectedAspectRatio={selectedAspectRatio}
            onAspectRatioChange={setSelectedAspectRatio}
          />
        </div>

        {/* Center — Camera */}
        <div className="flex-1 min-w-0 flex flex-col">
          <CameraPanel
            videoRef={videoRef}
            selectedFilter={selectedFilter}
            isMirrored={isMirrored}
            boothState={boothState}
            countdownValue={countdownValue}
            isFlashing={isFlashing}
            cameraReady={cameraReady}
            cameraError={cameraError}
            onRetryCamera={startCamera}
            onCapture={startCountdown}
            onStartSequence={startSequence}
            onReset={handleReset}
            allSlotsFilled={allSlotsFilled}
            activeSlotIndex={activeSlotIndex}
            totalSlots={selectedLayout.rows * selectedLayout.cols}
            isManualMode={isManualMode}
            retakeSlotIndex={retakeSlotIndex}
            capturedSlots={capturedSlots}
            selectedAspectRatio={selectedAspectRatio}
          />
        </div>

        {/* Right — Strip Preview */}
        <div className="w-72 flex-shrink-0 overflow-y-auto scrollbar-thin">
          <StripPreviewPanel
            capturedSlots={capturedSlots}
            selectedLayout={selectedLayout}
            selectedFilter={selectedFilter}
            selectedFrame={selectedFrame}
            boothState={boothState}
            activeSlotIndex={activeSlotIndex}
            onRetake={handleRetake}
            onReset={handleReset}
          />
        </div>
      </div>
    </div>
  );
}