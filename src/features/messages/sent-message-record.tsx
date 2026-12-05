import { useCallback, useState } from "react";
import Alert from "@/components/alert";
import Listbox from "@/components/listbox";
import {
  useRecordSnapshot,
  type RecordSnapshot,
} from "@/features/manager/records/use-record-snapshot";
import { studioAPI as api } from "@/lib/api/client";
import { fullName } from "@/lib/events/attendees";
import type { Event, Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import type { MessagePage } from "./types";

export default function SentMessageRecord({
  event,
  guests,
  initialGuest,
}: {
  event: Event;
  guests: RecordSnapshot<Guest[]>;
  initialGuest: string | null;
}) {
  const i18n = useTranslator();
  const [selected, setSelected] = useState(initialGuest);
  const list = guests.data ?? [];
  const guest =
    list.find((item) => item.id === selected) ??
    list.find((item) => item.sentAt) ??
    list[0];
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
        <>
          <div className="sent-message-recipient">
            <Listbox
              aria-label={i18n("Invitado")}
              value={guest.id}
              onValueChange={setSelected}
            >
              {list.map((item) => (
                <option key={item.id} value={item.id}>
                  {fullName(item)}
                </option>
              ))}
            </Listbox>
          </div>
          <SentMessageList key={guest.id} event={event} guestId={guest.id} />
        </>
      ) : (
        <p>{i18n("No hay invitados en esta lista.")}</p>
      )}
    </section>
  );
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

  const date = new Intl.DateTimeFormat(i18n.locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: event.timeZone || "UTC",
  });
  return (
    <>
      <ol className="sent-message-list">
        {messages.map((message) => (
          <li key={message.id}>
            <time dateTime={message.createdAt}>
              {date.format(new Date(message.createdAt))}
            </time>
            <p>{message.text || message.media?.filename}</p>
          </li>
        ))}
      </ol>
      {error && <Alert>{error}</Alert>}
      {page?.hasMore && (
        <button type="button" disabled={busy} onClick={() => void loadOlder()}>
          {i18n(busy ? "Cargando mensajes…" : "Ver mensajes anteriores")}
        </button>
      )}
    </>
  );
}
