"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslator } from "@/lib/i18n/react";
import type { Event, Guest } from "@/lib/events/types";
import Alert from "@/components/alert";
import Icon from "@/components/icon";
import { useClock } from "@/components/use-clock";
import { useInbox } from "./use-inbox";
import ConversationPanel from "./conversation-panel";
import ConversationList from "./conversation-list";
import CampaignActions from "./campaign-actions";
export default function MessagesWorkspace({
  event,
  guests,
  canPayments,
  onGuestUpdated,
  active = true,
}: {
  event: Event;
  guests: Guest[];
  canPayments: boolean;
  onGuestUpdated: () => Promise<void>;
  active?: boolean;
}) {
  const i18n = useTranslator(),
    params = useSearchParams();
  const inbox = useInbox(event.id, params.get("guest") || undefined, active);
  const now = useClock();
  const selected = guests.find((g) => g.id === inbox.guestId);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  return (
    <div className="messages-workspace">
      <Alert>{inbox.error}</Alert>
      <div className="inbox-heading">
        <p className="inbox-event-title">
          <Icon name="lucide:message-circle" />
          {event.title}
        </p>
        <span>
          {i18n("{v0} pendientes de atender", {
            v0: String(inbox.conversations.filter((c) => c.pending).length),
          })}
        </span>
      </div>
      <CampaignActions event={event} guests={guests} active={active} />
      <div className={`inbox-layout ${selected ? "has-conversation" : ""}`}>
        <ConversationList
          guests={guests}
          conversations={inbox.conversations}
          loading={inbox.loading}
          selectedId={selected?.id}
          onSelect={inbox.select}
          canStart={guests.some((guest) => Boolean(guest.phone))}
          now={now}
        />
        {selected ? (
          <ConversationPanel
            key={selected.id}
            event={event}
            guest={selected}
            inbox={inbox}
            canPayments={canPayments}
            active={active}
            text={drafts[selected.id] ?? ""}
            onTextChange={(value) =>
              setDrafts((current) => ({ ...current, [selected.id]: value }))
            }
            onGuestUpdated={onGuestUpdated}
          />
        ) : (
          <div className="inbox-select-empty">
            <Icon name="lucide:message-circle" />
            <h2>{i18n("Elige una conversación")}</h2>
            <p>
              {i18n(
                "Abre un chat o inicia un mensaje con cualquier invitado de este evento.",
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
