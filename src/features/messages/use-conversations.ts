import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { useTranslator } from "@/lib/i18n/react";
import type { Conversation } from "./types";

export function useConversations(
  base: string,
  visible: boolean,
  onError: (message: string) => void,
) {
  const i18n = useTranslator();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const refresh = useCallback(
    async (usable: () => boolean = () => true) => {
      const list = await api<Conversation[]>(base, undefined, undefined, i18n);
      if (usable()) {
        setConversations(list);
        setLoading(false);
      }
    },
    [base, i18n],
  );

  useEffect(() => {
    if (!visible) return;
    let active = true;
    const load = async () => {
      try {
        await refresh(() => active);
      } catch (failure) {
        if (active) {
          onError((failure as Error).message);
          setLoading(false);
        }
      }
    };
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 12000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [refresh, visible, onError]);
  return { conversations, loading, refresh };
}
