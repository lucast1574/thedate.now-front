import { useEffect } from "react";
import { APIRequestError } from "@/lib/api/client";

export function useLiveResponses(
  enabled: boolean,
  refresh: () => Promise<void>,
  onError: (message: string) => void,
) {
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let pending = false;
    let consecutiveFailures = 0;
    let timer: ReturnType<typeof setTimeout>;
    async function sync() {
      clearTimeout(timer);
      if (stopped || pending || document.hidden || !navigator.onLine) return;
      pending = true;
      try {
        await refresh();
        consecutiveFailures = 0;
      } catch (error) {
        consecutiveFailures++;
        const transient = error instanceof APIRequestError && error.transient;
        if (!stopped && (!transient || consecutiveFailures >= 2))
          onError((error as Error).message);
      } finally {
        pending = false;
        if (!stopped) timer = setTimeout(sync, 5000);
      }
    }
    timer = setTimeout(sync, 5000);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("focus", sync);
    window.addEventListener("online", sync);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("focus", sync);
      window.removeEventListener("online", sync);
    };
  }, [enabled, refresh, onError]);
}
