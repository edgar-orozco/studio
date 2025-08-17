"use client";

import { useEffect } from 'react';
import { useToast } from "@/hooks/use-toast"

export default function ServiceWorkerRegistrar() {
  const { toast } = useToast();

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
          console.log('SW registered: ', registration);
        }).catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
          toast({
            title: "Offline mode failed",
            description: "Could not register service worker for offline capabilities.",
            variant: "destructive",
          })
        });
      });
    }
  }, [toast]);

  return null;
}
