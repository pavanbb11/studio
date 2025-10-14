"use client";

import { useRef, useEffect, useCallback, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoaderCircle, Camera, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CameraCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUri: string) => void;
}

export function CameraCapture({ isOpen, onClose, onCapture }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraLoading, setIsCameraLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Camera not supported on this device.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraLoading(false);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      let message = "Could not access the camera. Please check permissions.";
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          message = "Camera access was denied. Please allow camera access in your browser settings.";
        } else if (err.name === 'NotFoundError') {
          message = "No camera found on this device.";
        }
      }
      setError(message);
      setIsCameraLoading(false);
      toast({
        variant: 'destructive',
        title: 'Camera Error',
        description: message,
      });
      onClose();
    }
  }, [onClose, toast]);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setIsCameraLoading(true);
      setError(null);
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        onCapture(dataUri);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl p-0">
        <DialogHeader className="p-4">
          <DialogTitle className="font-headline">Take a Photo</DialogTitle>
        </DialogHeader>
        <div className="relative aspect-[4/3] bg-black">
          {isCameraLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-background">
              <LoaderCircle className="animate-spin h-8 w-8" />
              <p className="mt-2">Starting camera...</p>
            </div>
          )}
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="hidden" />
        </div>
        <DialogFooter className="p-4 bg-muted/50 flex-row justify-center sm:justify-center">
            <Button size="lg" onClick={handleCapture} disabled={isCameraLoading || !!error} className="w-full sm:w-auto">
              <Camera className="mr-2 h-5 w-5" />
              Take Photo
            </Button>
            <Button size="lg" variant="outline" onClick={onClose} className="w-full sm:w-auto mt-0">
                <X className="mr-2 h-5 w-5" />
                Cancel
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
