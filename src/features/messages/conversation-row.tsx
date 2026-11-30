import Icon from "@/components/icon";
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
  const hasIncoming =
    conversation.hasIncoming ?? conversation.last.direction === "in";
  const needsAttention = conversation.unread || conversation.pending;
  return (
    <button
      type="button"
      className={selected ? "is-selected" : ""}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="conversation-heading">
        <strong>{fullName(guest)}</strong>
        <span className="conversation-context">
          <time dateTime={conversation.last.createdAt}>
            {new Date(conversation.last.createdAt).toLocaleDateString(
              i18n.locale,
            )}
          </time>
          {(hasIncoming || conversation.unread) && (
            <small
              className={needsAttention ? "conversation-attention" : undefined}
            >
              {i18n(
                conversation.unread
                  ? "Nuevo"
                  : conversation.pending
                    ? "Por atender"
                    : "Atendido",
              )}
            </small>
          )}
        </span>
      </span>
      <p>{conversation.last.text || i18n("Adjunto recibido")}</p>
      <span className="conversation-labels">
        <small>{responseLabel(guest, now, i18n)}</small>
        {paymentDue && (
          <small className="conversation-payment">
            <Icon name="lucide:banknote" />
            {i18n("Pago pendiente")}
          </small>
        )}
      </span>
    </button>
  );
}
