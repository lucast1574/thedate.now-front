import { useState } from "react";
import { useTranslator } from "@/lib/i18n/react";
import Icon from "@/components/icon";
import Listbox from "@/components/listbox";
import { fullName } from "@/lib/events/attendees";
import type { Guest } from "@/lib/events/types";
import type { Conversation } from "./types";
import SentInvitationContacts from "./sent-invitation-contacts";
import ConversationRow from "./conversation-row";
export default function ConversationList({
  guests,
  conversations,
  loading,
  selectedId,
  onSelect,
  now,
  canStart,
}: {
  guests: Guest[];
  conversations: Conversation[];
  loading: boolean;
  selectedId?: string;
  onSelect: (id: string) => void;
  now: number;
  canStart: boolean;
}) {
  const i18n = useTranslator();
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all"),
    [picking, setPicking] = useState(false);
  const byId = new Map(guests.map((guest) => [guest.id, guest]));
  const searchable = (guest: Guest) => {
    const term = query.trim().toLocaleLowerCase(i18n.locale);
    const digits = term.replace(/\D/g, "");
    return (
      fullName(guest).toLocaleLowerCase(i18n.locale).includes(term) ||
      Boolean(
        digits &&
        /^[+\d\s().-]+$/.test(term) &&
        guest.phone.replace(/\D/g, "").includes(digits),
      )
    );
  };
  const recipients = picking
    ? guests.filter((guest) => guest.phone && searchable(guest))
    : [];
  const withConversation = new Set(conversations.map((item) => item.guestId));
  const sentContacts =
    !picking && !loading && filter === "all"
      ? guests.filter(
          (guest) =>
            guest.sentAt &&
            guest.phone &&
            !withConversation.has(guest.id) &&
            searchable(guest),
        )
      : [];
  const filtered = conversations.filter((c) => {
    const guest = byId.get(c.guestId);
    return (
      guest &&
      searchable(guest) &&
      (filter === "all" ||
        ((c.hasIncoming ?? c.last.direction === "in") &&
          (filter === "pending" ? c.pending : !c.pending)))
    );
  });
  return (
    <aside className="inbox-list" aria-label={i18n("Conversaciones")}>
      <div className="message-center-tools">
        {canStart && (
          <button
            type="button"
            className="office-button inbox-new-message"
            aria-pressed={picking}
            onClick={() => {
              setPicking(!picking);
              setQuery("");
            }}
          >
            <Icon name={picking ? "lucide:arrow-left" : "lucide:square-pen"} />
            {i18n(picking ? "Volver a conversaciones" : "Nuevo mensaje")}
          </button>
        )}
        <label className="message-center-search">
          <Icon name="lucide:search" />
          <input
            type="search"
            name="guest-search"
            autoComplete="off"
            spellCheck={false}
            aria-label={i18n(
              picking ? "Buscar invitado o teléfono" : "Buscar conversación",
            )}
            placeholder={i18n("Buscar invitado o teléfono")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {!picking && (
          <Listbox
            aria-label={i18n("Estado de las conversaciones")}
            value={filter}
            onValueChange={setFilter}
          >
            <option value="all">{i18n("Todos")}</option>
            <option value="pending">{i18n("Pendientes de atender")}</option>
            <option value="attended">{i18n("Atendidas")}</option>
          </Listbox>
        )}
      </div>
      {picking && !recipients.length && (
        <p className="inbox-filter-empty">
          {i18n("No encontramos invitados con ese nombre o teléfono.")}
        </p>
      )}
      {picking &&
        recipients.map((guest) => (
          <button
            key={guest.id}
            type="button"
            aria-pressed={selectedId === guest.id}
            className={selectedId === guest.id ? "is-selected" : ""}
            onClick={() => onSelect(guest.id)}
          >
            <strong>{fullName(guest)}</strong>
            <small>{guest.phone}</small>
          </button>
        ))}
      {!picking &&
        !loading &&
        !filtered.length &&
        !sentContacts.length &&
        (query.trim() || filter !== "all" || conversations.length > 0) && (
          <p className="inbox-filter-empty">
            {i18n("No hay conversaciones con estos filtros.")}
          </p>
        )}

      {!picking && loading && <p role="status">{i18n("Cargando mensajes…")}</p>}
      {!picking &&
        !loading &&
        !query.trim() &&
        filter === "all" &&
        !conversations.length &&
        !sentContacts.length && (
          <div className="inbox-empty">
            <Icon name="lucide:messages-square" />
            <h2>{i18n("Aún no hay conversaciones")}</h2>
            <p>
              {i18n(
                "Los mensajes de WhatsApp de este evento aparecerán aquí. Puedes iniciar un chat desde Nuevo mensaje.",
              )}
            </p>
          </div>
        )}
      {!picking &&
        filtered.map((conversation) => {
          const guest = byId.get(conversation.guestId);
          if (!guest) return null;
          return (
            <ConversationRow
              key={guest.id}
              guest={guest}
              conversation={conversation}
              selected={guest.id === selectedId}
              onSelect={() => onSelect(guest.id)}
              now={now}
            />
          );
        })}
      {sentContacts.length > 0 && (
        <SentInvitationContacts
          guests={sentContacts}
          now={now}
          selectedId={selectedId}
          onSelect={onSelect}
        />
      )}
    </aside>
  );
}
