'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { playBeep, vibrate } from '@/utils/helpers';

interface BarcodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (error: string) => void;
}

const SCANNER_ID = 'barcode-scanner-region';

export default function BarcodeScanner({ onScanSuccess, onScanError }: BarcodeScannerProps) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState(false);
  const [error, setError] = useState<string>('');
  const lastScanRef = useRef<string>('');
  const lastScanTimeRef = useRef<number>(0);

  const stopScanner = useCallback(async () => {
    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
    } catch { /* ignore */ }
    setIsScanning(false);
  }, []);

  const startScanner = useCallback(async (mode: 'environment' | 'user' = 'environment') => {
    try {
      await stopScanner();
      setError('');

      // Just to know if we have multiple cameras for the switch button
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length > 0) {
        setCameras(devices);
      }

      setFacingMode(mode);

      const scanner = new Html5Qrcode(SCANNER_ID, {
        verbose: false,
        // Restricting formats vastly improves scanning speed for long modems barcodes
        formatsToSupport: [
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.QR_CODE
        ],
        experimentalFeatures: {
          useBarCodeDetectorIfSupported: true
        }
      });
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: mode }, // This object has EXACTLY 1 key, fulfilling html5-qrcode requirements
        { 
          fps: 20, // Increased FPS for faster native-like response
          // Focus the decoder only on the center region. Crucial for long/dense barcodes in high-res!
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            return {
              width: viewfinderWidth * 0.9,
              height: viewfinderHeight * 0.4
            };
          },
          // We put facingMode inside videoConstraints so it doesn't get overridden by resolution settings.
          // High resolution (1080p) allows scanning from further away, fixing the close-up blur issue!
          videoConstraints: {
            facingMode: mode,
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }
        },
        (decodedText) => {
          const now = Date.now();
          if (decodedText === lastScanRef.current && now - lastScanTimeRef.current < 3000) return;
          lastScanRef.current = decodedText;
          lastScanTimeRef.current = now;
          playBeep();
          vibrate(200);
          onScanSuccess(decodedText);
        },
        undefined // ignore errors during scanning
      );

      setIsScanning(true);
    } catch (err) {
      console.error('Camera access error:', err);
      const msg = typeof err === 'string' ? err : (err instanceof Error ? err.message : 'Gagal mengakses kamera');
      setError(msg);
      onScanError?.(msg);
    }
  }, [stopScanner, onScanSuccess, onScanError]);

  useEffect(() => {
    startScanner('environment'); // Always start with back camera
    return () => { stopScanner(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchCamera = async () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    await startScanner(nextMode);
  };

  const toggleTorch = async () => {
    try {
      const track = scannerRef.current?.getRunningTrackCameraCapabilities?.();
      if (track?.torchFeature?.().isSupported()) {
        await track.torchFeature().apply(!torchOn);
        setTorchOn(!torchOn);
      }
    } catch { /* torch not supported */ }
  };

  return (
    <div className="w-full">
      {/* Scanner viewport */}
      <div className="relative rounded-2xl overflow-hidden bg-black">
        <div id={SCANNER_ID} className="w-full" />

        {/* Overlay controls */}
        {isScanning && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3 px-4">
            {cameras.length > 1 && (
              <button
                onClick={switchCamera}
                className="px-4 py-2 bg-black/60 backdrop-blur-sm text-white rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-black/80 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Switch
              </button>
            )}
            <button
              onClick={toggleTorch}
              className={`px-4 py-2 backdrop-blur-sm rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
                torchOn ? 'bg-yellow-500/80 text-black' : 'bg-black/60 text-white hover:bg-black/80'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Flash
            </button>
          </div>
        )}

        {/* Scan line animation */}
        {isScanning && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-72 h-36 border-2 border-blue-400/50 rounded-xl relative">
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-blue-400 animate-scanLine" />
              <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-blue-400 rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-blue-400 rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-blue-400 rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-blue-400 rounded-br-lg" />
            </div>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-3 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => startScanner(facingMode)}
            className="mt-2 text-sm font-medium text-red-700 dark:text-red-300 underline"
          >
            Coba lagi
          </button>
        </div>
      )}

      {/* Status */}
      <div className="mt-3 flex items-center justify-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {isScanning ? 'Scanner aktif - arahkan barcode ke kamera' : 'Scanner tidak aktif'}
        </p>
      </div>
    </div>
  );
}
