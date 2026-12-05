import { useCallback, useState } from "react";
import Alert from "@/components/alert";
import Icon from "@/components/icon";
import {
  useRecordSnapshot,
  type RecordSnapshot,
} from "@/features/manager/records/use-record-snapshot";
import { studioAPI as api } from "@/lib/api/client";
import { fullName } from "@/lib/events/attendees";
import type { Event, Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import type { MessagePage } from "./types";
import SentMessageTimeline from "./sent-message-timeline";

export default function SentMessageRecord({
  event,
  guests,
  guestId,
  onSelectGuest,
}: {
  event: Event;
  guests: RecordSnapshot<Guest[]>;
  guestId: string | null;
  onSelectGuest: (id: string) => void;
}) {
  const i18n = useTranslator();
  const [query, setQuery] = useState("");
  const term = searchName(query.trim());
  const list = guests.data ?? [];
  const guest =
    list.find((item) => item.id === guestId) ??
    list.find((item) => item.sentAt) ??
    list[0];
  const visibleGuests = list.filter((item) =>
    searchName(fullName(item)).includes(term),
  );
  const title = i18n("Mensajes enviados");
  return (
    <section
      className="event-record-details sent-message-record"
      aria-label={title}
    >
      <h2>{title}</h2>
      {guests.error ? (
        <>
          <Alert>{guests.error}</Alert>
          <button type="button" onClick={guests.retry}>
            {i18n("Volver a intentar")}
          </button>
        </>
      ) : !guests.data ? (
        <p role="status">{i18n("Cargando información…")}</p>
      ) : guest ? (
        <div className="sent-message-workspace">
          <aside className="sent-message-guests" aria-label={i18n("Invitados")}>
            <label className="message-center-search">
              <Icon name="lucide:search" />
              <input
                type="search"
                aria-label={i18n("Buscar por nombre")}
                placeholder={i18n("Buscar por nombre")}
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div className="sent-message-guest-list">
              {visibleGuests.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === guest.id}
                  onClick={() => onSelectGuest(item.id)}
                >
                  <span className="sent-message-initial" aria-hidden="true">
                    {Array.from(fullName(item).trim())[0]?.toLocaleUpperCase(
                      i18n.locale,
                    )}
                  </span>
                  <span>{fullName(item)}</span>
                  {item.id === guest.id && <Icon name="lucide:check" />}
                </button>
              ))}
              {!visibleGuests.length && (
                <p role="status">{i18n("No hay invitados con este filtro.")}</p>
              )}
            </div>
          </aside>
          <section className="sent-message-thread" aria-label={fullName(guest)}>
            <header>
              <div>
                <h3>{fullName(guest)}</h3>
                {guest.phone && <p>{guest.phone}</p>}
              </div>
              <span>
                <Icon name="lucide:lock-keyhole" />
                {i18n("Solo lectura")}
              </span>
            </header>
            <SentMessageList key={guest.id} event={event} guestId={guest.id} />
          </section>
        </div>
      ) : (
        <p>{i18n("No hay invitados en esta lista.")}</p>
      )}
    </section>
  );
}

function searchName(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function SentMessageList({
  event,
  guestId,
}: {
  event: Event;
  guestId: string;
}) {
  const i18n = useTranslator();
  const path = `/api/backend/events/${encodeURIComponent(event.id)}/sent-messages/${encodeURIComponent(guestId)}`;
  const load = useCallback(
    () => api<MessagePage>(path, undefined, undefined, i18n),
    [path, i18n],
  );
  const first = useRecordSnapshot(load);
  const [olderPages, setOlderPages] = useState<MessagePage[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const page = olderPages.at(-1) ?? first.data;

  async function loadOlder() {
    const before = page?.messages.at(-1)?.id;
    if (!before || busy) return;
    setBusy(true);
    setError("");
    try {
      const query = new URLSearchParams({ before });
      const next = await api<MessagePage>(
        `${path}?${query}`,
        undefined,
        undefined,
        i18n,
      );
      setOlderPages((pages) => [...pages, next]);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (first.error)
    return (
      <>
        <Alert>{first.error}</Alert>
        <button type="button" onClick={first.retry}>
          {i18n("Volver a intentar")}
        </button>
      </>
    );
  if (!first.data) return <p role="status">{i18n("Cargando mensajes…")}</p>;
  const messages = [first.data, ...olderPages].flatMap((item) => item.messages);
  if (!messages.length)
    return <p>{i18n("Todavía no hay mensajes enviados a este invitado.")}</p>;

  return (
    <>
      <SentMessageTimeline
        messages={messages}
        timeZone={event.timeZone || "UTC"}
      />
      {error && <Alert>{error}</Alert>}
      {page?.hasMore && (
        <button
          className="sent-message-older"
          type="button"
          disabled={busy}
          onClick={() => void loadOlder()}
        >
          {i18n(busy ? "Cargando mensajes…" : "Ver mensajes anteriores")}
        </button>
      )}
    </>
  );
}
