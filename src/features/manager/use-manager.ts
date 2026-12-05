"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useCallback, useEffect, useRef, useState } from "react";
import { eventReadOnly } from "@/lib/events/event-closure";
import { useEventReadOnly } from "@/features/studio/use-event-read-only";
import { useEventRecency } from "@/features/studio/use-event-recency";
import { studioAPI as api } from "@/lib/api/client";
import type { Event, Guest, GuestFields, User } from "@/lib/events/types";
import { emptyPlan, type SeatingPlan } from "@/lib/events/seating";
import { useSeatingAutosave } from "./use-seating-autosave";
import { useLiveResponses } from "./use-live-responses";
import { reconcileSeatingSave } from "@/lib/events/seating-save";
export function useManager(id: string) {
  const i18n = useTranslator();

  const [event, setEvent] = useState<Event | null>(null),
    [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]),
    [plan, setPlan] = useState(emptyPlan);
  const [refreshError, setRefreshError] = useState("");
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false),
    [stale, setStale] = useState(false);
  const dirtyRef = useRef(false),
    versionRef = useRef(0),
    planRef = useRef(plan),
    savingPlan = useRef(false);
  const readOnly = useEventReadOnly(event);
  useEventRecency(user?.id, event?.kind, event?.id);
  const refresh = useCallback(
    async (discard = false) => {
      const [list, remote, events] = await Promise.all([
        api<Guest[]>(
          `/api/backend/events/${id}/guests`,
          undefined,
          undefined,
          i18n,
        ),
        api<SeatingPlan>(
          `/api/backend/events/${id}/seating`,
          undefined,
          undefined,
          i18n,
        ),
        api<Event[]>("/api/backend/events", undefined, undefined, i18n),
      ]);
      const latest = events.find((e) => e.id === id);
      if (latest) setEvent(latest);
      setGuests(list);
      if (!dirtyRef.current || discard) {
        planRef.current = remote;
        setPlan(remote);
        versionRef.current = remote.version;
        setDirty(false);
        dirtyRef.current = false;
        setStale(false);
      } else if (!savingPlan.current && remote.version !== versionRef.current)
        setStale(true);
      setRefreshError("");
    },
    [id, i18n],
  );
  useEffect(() => {
    let active = true;
    Promise.all([
      api<Event[]>("/api/backend/events", undefined, undefined, i18n),
      api<User>("/api/session", undefined, undefined, i18n),
    ])
      .then(async ([list, current]) => {
        if (!active) return;
        const found = list.find((e) => e.id === id);
        if (!found) throw new Error(i18n("No tienes acceso a este evento."));
        setEvents(list);
        setEvent(found);
        setUser(current);
        if (
          !found.isDemo &&
          found.paymentStatus === "paid" &&
          !eventReadOnly(found)
        ) {
          await refresh().catch((failure: Error) => {
            if (active) setRefreshError(failure.message);
          });
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id, refresh, i18n]);
  useLiveResponses(
    Boolean(
      event && !readOnly && !event.isDemo && event.paymentStatus === "paid",
    ),
    refresh,
    setRefreshError,
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function update(next: SeatingPlan) {
    if (eventReadOnly(event)) return;
    planRef.current = next;
    setPlan(next);
    setDirty(true);
    dirtyRef.current = true;
  }
  async function run(
    task: () => Promise<unknown>,
    message: string,
    interactive = true,
  ) {
    if (interactive) setBusy(true);
    setError("");
    setNotice("");
    try {
      await task();
      setNotice(message);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      if (interactive) setBusy(false);
    }
  }
  const save = () =>
    run(
      async () => {
        if (eventReadOnly(event)) return;
        const submitted = planRef.current;
        savingPlan.current = true;
        try {
          const saved = await api<SeatingPlan>(
            `/api/backend/events/${id}/seating`,
            "PATCH",
            submitted,
            i18n,
          );
          const next = reconcileSeatingSave(planRef.current, submitted, saved);
          planRef.current = next.plan;
          setPlan(next.plan);
          versionRef.current = saved.version;
          setDirty(next.dirty);
          dirtyRef.current = next.dirty;
          setStale(false);
        } finally {
          savingPlan.current = false;
        }
        await refresh();
      },
      "",
      false,
    );
  const add = (fields: GuestFields) =>
    run(async () => {
      if (eventReadOnly(event)) return;
      await api(`/api/backend/events/${id}/guests`, "POST", fields, i18n);
      await refresh();
    }, i18n("Invitado añadido."));

  const autosave = useSeatingAutosave(
    plan,
    dirty && !readOnly,
    busy,
    stale,
    save,
  );
  return {
    readOnly,
    autosave,
    event,
    events,
    user,
    guests,
    plan,
    error: error || refreshError,
    notice,
    busy,
    dirty,
    stale,
    update,
    save,
    add,
    refresh,
    run,
  };
}
