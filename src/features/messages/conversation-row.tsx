import { useTranslator } from "@/lib/i18n/react";
import { fullName, responseLabel } from "@/lib/events/attendees";
import type { Guest } from "@/lib/events/types";
import type { Conversation } from "./types";

export default function ConversationRow({
  guest,
  conversation,
  paymentDue,
  selected,
  onSelect,
  now,
}: {
  guest: Guest;
  conversation: Conversation;
  paymentDue: boolean;
  selected: boolean;
  onSelect: () => void;
  now: number;
}) {
  const i18n = useTranslator();
  return (
    <button
      type="button"
      className={selected ? "is-selected" : ""}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span>
        <strong>{fullName(guest)}</strong>
        <time dateTime={conversation.last.createdAt}>
          {new Date(conversation.last.createdAt).toLocaleDateString(
            i18n.locale,
          )}
        </time>
      </span>
      <p>{conversation.last.text || i18n("Adjunto recibido")}</p>
      <span className="conversation-labels">
        <small>{responseLabel(guest, now, i18n)}</small>
        {paymentDue && (
          <small className="conversation-status is-payment-due">
            {i18n("Pendiente de pago")}
          </small>
        )}
        {conversation.unread ? (
          <small className="inbox-new">{i18n("Nuevo")}</small>
        ) : (
          (conversation.hasIncoming ??
            conversation.last.direction === "in") && (
            <small
              className={`conversation-status ${conversation.pending ? "is-pending" : "is-attended"}`}
            >
              {conversation.pending
                ? i18n("Pendiente de atender")
                : i18n("Atendido")}
            </small>
          )
        )}
      </span>
    </button>
  );
}
