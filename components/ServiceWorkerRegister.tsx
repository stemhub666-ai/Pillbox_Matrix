"use client";

import { useEffect } from "react";
import { usePillboxStore } from "@/lib/store";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    const unregisterInDevelopment = async () => {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    };

    const register = async () => {
      try {
        if (process.env.NODE_ENV !== "production") {
          await unregisterInDevelopment();
          return;
        }

        await navigator.serviceWorker.register("/service-worker.js");
      } catch (error) {
        usePillboxStore.getState().recordError({
          message:
            error instanceof Error
              ? `Service Worker 注册失败：${error.message}`
              : "Service Worker 注册失败"
        });
      }
    };

    void register();
  }, []);

  return null;
}
