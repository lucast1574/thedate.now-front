import { useEffect, useRef, useState } from "react";
import { useTranslator } from "@/lib/i18n/react";
import { studioAPI as api } from "@/lib/api/client";
import { refreshInboxStatus } from "./inbox-updates";
import type { InboxMessage, MessagePage } from "./types";
import { mergeMessages } from "./merge-messages";
import { useConversations } from "./use-conversations";

export function useInbox(
  eventId: string,
  initialGuest?: string,
  visible = true,
) {
  const i18n = useTranslator();
  const base = `/api/backend/events/${eventId}/conversations`;
  const [guestId, setGuestId] = useState(initialGuest || "");
  const [messages, setMessages] = useState<InboxMessage[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const [threadError, setThreadError] = useState("");
  const [loadedGuest, setLoadedGuest] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const running = useRef(false),
    selected = useRef(initialGuest || "");
  const opened = useRef("");
  const requests = useRef(new Map<string, { id: string; text: string }>());
  const {
    conversations,
    loading,
    refresh,
    error: listError,
  } = useConversations(base, visible);
  useEffect(() => {
    if (!guestId || !visible) return;
    let active = true;
    const load = async () => {
      try {
        const page = await api<MessagePage>(
          `${base}/${guestId}`,
          undefined,
          undefined,
          i18n,
        );
        if (!active) return;
        setMessages((current) =>
          mergeMessages(current, page.messages, guestId),
        );
        if (opened.current !== guestId) {
          opened.current = guestId;
          setHasMore(page.hasMore);
          setLoadedGuest(guestId);
        }
        const latest = page.messages.find((m) => m.direction === "in");
        if (latest) {
          await api(
            `${base}/${guestId}`,
            "PATCH",
            { through: latest.id },
            i18n,
          );
          refreshInboxStatus();
          if (active) await refresh(() => active);
        }
        if (active) setThreadError("");
      } catch (e) {
        if (active) {
          setLoadedGuest(guestId);
          setThreadError((e as Error).message);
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
  }, [base, guestId, i18n, refresh, revision, visible]);
  async function run(action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  const attend = (attended: boolean) =>
    run(async () => {
      const through = [...messages]
        .reverse()
        .find((m) => m.direction === "in")?.id;
      if (!through) return;
      await api(`${base}/${guestId}`, "PATCH", { through, attended }, i18n);
      refreshInboxStatus();
      await refresh();
    });
  const send = (text: string) =>
    run(async () => {
      const previous = requests.current.get(guestId);
      const request =
        previous?.text === text ? previous : { id: crypto.randomUUID(), text };
      requests.current.set(guestId, request);
      const result = await api<InboxMessage>(
        `${base}/${guestId}`,
        "POST",
        {
          requestId: request.id,
          text,
          replyTo: [...messages].reverse().find((m) => m.direction === "in")
            ?.id,
        },
        i18n,
      );
      if (selected.current === guestId)
        setMessages((current) => mergeMessages(current, [result], guestId));
      void refresh().catch(() => undefined);
      if (result.delivery === "failed") {
        requests.current.delete(guestId);
        throw new Error(
          i18n("WhatsApp rechazó el envío. Puedes intentarlo de nuevo."),
        );
      }
      if (result.delivery !== "sent")
        throw new Error(
          i18n(
            "El envío necesita verificación en WhatsApp. No lo repitas para evitar duplicados.",
          ),
        );
      requests.current.delete(guestId);
    });
  const older = () =>
    run(async () => {
      const before = messages[0]?.id;
      if (!before) return;
      const page = await api<MessagePage>(
        `${base}/${guestId}?before=${before}`,
        undefined,
        undefined,
        i18n,
      );
      if (selected.current === guestId) {
        setMessages((current) =>
          mergeMessages(current, page.messages, guestId),
        );
        setHasMore(page.hasMore);
      }
    });
  return {
    conversations,
    guestId,
    select: (id: string) => {
      if (selected.current === id) return;
      selected.current = id;
      opened.current = "";
      setGuestId(id);
      setMessages([]);
      setLoadedGuest("");
      setHasMore(false);
      setThreadError("");
      setError("");
    },
    messages,
    hasMore,
    older,
    attend,
    send,
    busy,
    loading,
    threadLoading: loadedGuest !== guestId,
    error: error || threadError || listError,
    reload: () => setRevision((v) => v + 1),
  };
}
