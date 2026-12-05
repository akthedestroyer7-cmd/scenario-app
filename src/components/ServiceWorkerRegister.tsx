"use client";

import { useEffect } from "react";

export default function ServiceWorkerRegister({ urls }: { urls: string[] }) {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => reg.active?.postMessage({ type: "CACHE_URLS", urls }))
      .catch(() => {
        // Offline support is a bonus; the app works without it.
      });
  }, [urls]);

  return null;
}
