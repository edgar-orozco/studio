"use client";

import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { AlertCircle } from 'lucide-react';

interface QrScannerProps {
  onScan: (data: string) => void;
}

export default function QrScanner({ onScan }: QrScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!('BarcodeDetector' in window)) {
      setError("QR code scanning is not supported by your browser. Try updating it or use a different browser.");
      return;
    }

    const barcodeDetector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
    let animationFrameId: number;

    const detectCode = async () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        try {
          const barcodes = await barcodeDetector.detect(videoRef.current);
          if (barcodes.length > 0) {
            onScan(barcodes[0].rawValue);
            toast({ title: "QR Code Scanned!", description: `Found object ID.` });
            if (videoRef.current?.srcObject) {
              (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
            }
            return;
          }
        } catch (e) {
          console.error('Barcode detection failed:', e);
        }
      }
      animationFrameId = requestAnimationFrame(detectCode);
    };

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          animationFrameId = requestAnimationFrame(detectCode);
        }
      })
      .catch(err => {
        console.error("Error accessing camera:", err);
        setError("Could not access camera. Please grant permission and try again.");
      });

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, [onScan, toast]);

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="relative w-full max-w-sm aspect-square bg-muted rounded-lg overflow-hidden">
        <video ref={videoRef} className="w-full h-full object-cover" playsInline />
        {!error && 
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-3/4 h-3/4 border-4 border-white/50 rounded-lg animate-pulse"></div>
          </div>
        }
      </div>
       <p className="text-sm text-muted-foreground">Point your camera at a QR code.</p>
    </div>
  );
}
