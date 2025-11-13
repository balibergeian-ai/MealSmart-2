import React, { useEffect, useRef } from 'react';
import { XIcon } from './IconComponents';

declare const ZXing: any; // From the UMD script in index.html

interface BarcodeScannerProps {
  onScanSuccess: (text: string) => void;
  onClose: () => void;
  onError: (error: Error) => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({ onScanSuccess, onClose, onError }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const codeReaderRef = useRef<any>(null);

  useEffect(() => {
    if (typeof ZXing === 'undefined') {
        onError(new Error('Barcode scanning library not loaded.'));
        return;
    }

    const codeReader = new ZXing.BrowserMultiFormatReader();
    codeReaderRef.current = codeReader;
    let selectedDeviceId: string | undefined;

    const startScanner = async () => {
      try {
        const videoInputDevices = await codeReader.listVideoInputDevices();
        if (videoInputDevices.length > 0) {
          // Prefer back camera
          const rearCamera = videoInputDevices.find(device => device.label.toLowerCase().includes('back'));
          selectedDeviceId = rearCamera ? rearCamera.deviceId : videoInputDevices[0].deviceId;

          if (videoRef.current) {
            codeReader.decodeFromVideoDevice(selectedDeviceId, videoRef.current, (result, err) => {
              if (result) {
                onScanSuccess(result.getText());
              }
              if (err && !(err instanceof ZXing.NotFoundException)) {
                console.error('Barcode scan error:', err);
                onError(new Error('An error occurred while scanning.'));
              }
            });
          }
        } else {
            onError(new Error('No camera found. Please ensure you have a camera connected and have granted permission.'));
        }
      } catch (err) {
        console.error('Camera access error:', err);
        if (err instanceof Error && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
            onError(new Error('Camera permission was denied. Please enable camera access in your browser settings.'));
        } else {
            onError(new Error('Could not initialize camera.'));
        }
      }
    };
    
    startScanner();

    return () => {
      if (codeReaderRef.current) {
        codeReaderRef.current.reset();
      }
    };
  }, [onScanSuccess, onError]);

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center animate-fade-in p-4">
      <div className="relative bg-gray-800 rounded-2xl w-full max-w-lg aspect-square overflow-hidden shadow-2xl">
        <video ref={videoRef} className="w-full h-full object-cover" />
        <div className="absolute inset-0 flex items-center justify-center p-4">
            <div className="w-full h-1/2 border-4 border-dashed border-primary/50 rounded-xl" />
        </div>
        <p className="absolute bottom-4 left-0 right-0 text-center text-white bg-black/50 p-2 text-sm md:text-base">
            Position a barcode inside the frame
        </p>
        <button
          onClick={onClose}
          className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full"
          aria-label="Close scanner"
        >
          <XIcon />
        </button>
      </div>
    </div>
  );
};
