import { useId } from "react";
import Icon from "@/components/icon";
import { fullName, responseLabel } from "@/lib/events/attendees";
import type { Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function SentInvitationContacts({
  guests,
  now,
  searching,
  selectedId,
  onSelect,
}: {
  guests: Guest[];
  now: number;
  searching: boolean;
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const i18n = useTranslator();
  const heading = useId();
  return (
    <section
      className="inbox-list inbox-sent-contacts"
      aria-labelledby={heading}
    >
      <h2 id={heading}>
        {i18n(searching ? "Invitados" : "Invitaciones enviadas")}
      </h2>
      {guests.map((guest) => (
        <button
          key={guest.id}
          type="button"
          className={guest.id === selectedId ? "is-selected" : ""}
          aria-pressed={guest.id === selectedId}
          onClick={() => onSelect(guest.id)}
        >
          <strong>{fullName(guest)}</strong>
          <small>
            {searching ? guest.phone : responseLabel(guest, now, i18n)}
          </small>
          <span className="inbox-contact-action">
            <Icon name="lucide:message-circle" />
            {i18n("Escribir mensaje")}
          </span>
        </button>
      ))}
    </section>
  );
}
