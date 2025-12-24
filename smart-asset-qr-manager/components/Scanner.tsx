import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, ScanLine, AlertCircle } from 'lucide-react';

interface ScannerProps {
  onScan: (decodedText: string) => void;
  onClose: () => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScan, onClose }) => {
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Initialize scanner
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      },
      /* verbose= */ false
    );

    scannerRef.current = scanner;

    scanner.render(
      (decodedText) => {
        // Success callback
        onScan(decodedText);
        // Stop scanning after success to prevent multiple triggers
        scanner.clear().catch(console.error);
      },
      (errorMessage) => {
        // Error callback (called frequently when no QR is found)
        // console.warn(errorMessage);
      }
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(console.error);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl relative border border-zinc-800">
        <div className="flex justify-between items-center p-4 border-b border-zinc-800">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-zinc-100">
            <ScanLine className="w-5 h-5 text-emerald-400" />
            สแกน QR Code ครุภัณฑ์
          </h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-zinc-500" />
          </button>
        </div>
        
        <div className="p-4 bg-zinc-950">
           <div id="reader" className="w-full rounded-lg overflow-hidden border-2 border-zinc-800"></div>
           <p className="text-center text-sm text-zinc-500 mt-4">
             จัดตำแหน่ง QR code ให้อยู่ในกรอบเพื่อสแกน
           </p>
        </div>

        {error && (
            <div className="p-4 bg-red-900/20 text-red-400 flex items-center gap-2 text-sm border-t border-red-900/30">
                <AlertCircle className="w-4 h-4" />
                {error}
            </div>
        )}
      </div>
    </div>
  );
};

export default Scanner;