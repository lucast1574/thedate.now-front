"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useEventRecency } from "@/features/studio/use-event-recency";
import { api } from "@/lib/api/client";
import { blankEvent, eventPayload, normalizeEvent } from "@/lib/events/draft";
import type { Event, Guest, Kind, User } from "@/lib/events/types";
import { initialInvitation } from "./initial-invitation";

export function useStudioEvents(
  portal: Kind,
  user: User | null,
  onError: (message: string) => void,
) {
  const i18n = useTranslator();

  const requested = useSearchParams().get("event");
  const demoId = useSearchParams().get("demo");
  const creating = useSearchParams().get("new") === "1";
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<Event[]>([]);
  const [selected, setSelected] = useState<Event | null>(null);
  const [draft, setDraft] = useState<Event>(() => blankEvent(portal, i18n));
  const [guests, setGuests] = useState<Guest[]>([]);

  useEventRecency(user?.id, portal, selected?.id);

  const refreshEvents = useCallback(async () => {
    const list = (
      await api<Event[]>("/api/backend/events", undefined, undefined, i18n)
    ).filter((event) => event.kind === portal);
    setEvents(list);
    return list;
  }, [portal, i18n]);

  useEffect(() => {
    if (!user) return;
    let active = true;
    api<Event[]>("/api/backend/events", undefined, undefined, i18n)
      .then((all) => {
        if (!active) return;
        const list = all.filter((event) => event.kind === portal);
        const selectedEvent =
          creating || demoId
            ? undefined
            : list.find((event) => event.id === requested);
        setEvents(list);
        setSelected(selectedEvent ?? null);
        setDraft((current) =>
          selectedEvent
            ? normalizeEvent(selectedEvent)
            : creating
              ? current
              : blankEvent(portal, i18n),
        );
        setGuests([]);
      })
      .catch((err) => {
        if (active) onError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, portal, requested, creating, demoId, onError, i18n]);

  async function refreshGuests(event: Event) {
    setGuests(
      await api<Guest[]>(
        `/api/backend/events/${event.id}/guests`,
        undefined,
        undefined,
        i18n,
      ),
    );
  }
  async function select(event: Event) {
    setSelected(event);
    setDraft(normalizeEvent(event));
    if (
      event.isDemo ||
      event.paymentStatus !== "paid" ||
      (event.ownerId !== user?.id && user?.role !== "admin")
    )
      setGuests([]);
    else await refreshGuests(event);
  }
  function createDraft() {
    setSelected(null);
    setDraft(blankEvent(portal, i18n));
    setGuests([]);
  }
  async function saveEvent(dateNoticeConfirmed = false) {
    if (selected) {
      await api(
        `/api/backend/events/${selected.id}`,
        "PATCH",
        {
          ...eventPayload(draft, i18n),
          ...(dateNoticeConfirmed ? { dateNoticeConfirmed } : {}),
        },
        i18n,
      );
      const list = await refreshEvents();
      setSelected(list.find((event) => event.id === selected.id) ?? selected);
    } else {
      const created = await api<Event>(
        "/api/backend/events",
        "POST",
        initialInvitation(draft, i18n),
        i18n,
      );
      await refreshEvents();
      await select(created);
      return created;
    }
  }
  async function reloadSelected() {
    const list = await refreshEvents();
    const updated = list.find((event) => event.id === selected?.id);
    if (updated) {
      setSelected(updated);
    }
  }
  function reset() {
    setLoading(true);
    setEvents([]);
    createDraft();
  }
  return {
    events,
    loading,
    selected,
    draft,
    setDraft,
    guests,
    select,
    createDraft,
    saveEvent,
    refreshGuests,
    reloadSelected,
    reset,
  };
}
