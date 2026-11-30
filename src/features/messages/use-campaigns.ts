import { useEffect, useRef, useState } from "react";
import { studioAPI as api } from "@/lib/api/client";
import { useTranslator } from "@/lib/i18n/react";
import type { MessageCampaign } from "./types";

type CampaignInput = {
  kind: MessageCampaign["kind"];
  text: string;
  expected: number;
  startAt?: string;
  timeZone?: string;
  revision?: number;
};

export function useCampaigns(eventId: string, active: boolean) {
  const i18n = useTranslator();
  const path = `/api/backend/events/${eventId}/message-campaigns`;
  const [campaigns, setCampaigns] = useState<MessageCampaign[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const version = useRef(0);
  const request = useRef<{ id: string; content: string }>(null);

  useEffect(() => {
    if (!active) return;
    let mounted = true;
    let loading = false;
    async function load() {
      if (loading) return;
      loading = true;
      const generation = version.current;
      try {
        const list = await api<MessageCampaign[]>(
          path,
          undefined,
          undefined,
          i18n,
        );
        if (mounted && generation === version.current) {
          setCampaigns(list);
          setLoaded(true);
          setLoadError("");
        }
      } catch (failure) {
        if (mounted) setLoadError((failure as Error).message);
      } finally {
        loading = false;
      }
    }
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, 5000);
    return () => {
      mounted = false;
      window.clearInterval(timer);
    };
  }, [active, path, i18n]);

  async function create(input: CampaignInput) {
    const content = JSON.stringify(input);
    if (request.current?.content !== content) {
      request.current = { id: crypto.randomUUID(), content };
    }
    const result = await api<MessageCampaign>(
      path,
      "POST",
      { ...input, requestId: request.current.id },
      i18n,
    );
    request.current = null;
    version.current++;
    setCampaigns((list) => [
      result,
      ...list.filter((item) => item.id !== result.id),
    ]);
    setLoaded(true);
    setLoadError("");
  }
  return { campaigns, loaded, loadError, create };
}
