"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslator } from "@/lib/i18n/react";
import type { GuestPaymentLedger } from "@/features/payments/use-guest-payments";
import { admissionTotal } from "@/lib/events/admission";
import { partySeats } from "@/lib/events/attendees";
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
  ledger,
  onGuestUpdated,
  active = true,
}: {
  event: Event;
  guests: Guest[];
  canPayments: boolean;
  ledger: GuestPaymentLedger;
  onGuestUpdated: () => Promise<void>;
  active?: boolean;
}) {
  const i18n = useTranslator(),
    params = useSearchParams();
  const inbox = useInbox(event.id, params.get("guest") || undefined, active);
  const now = useClock();
  const selected = guests.find((g) => g.id === inbox.guestId);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const paymentDue = new Set<string>();
  const admission = event.admission;
  if (canPayments && admission?.enabled && !ledger.loading && !ledger.error) {
    const paidByGuest = new Map<string, number>();
    for (const { guestId, amountCents } of ledger.payments) {
      paidByGuest.set(guestId, (paidByGuest.get(guestId) ?? 0) + amountCents);
    }
    for (const guest of guests) {
      if (
        guest.response === "going" &&
        admissionTotal(admission, partySeats(guest)) >
          (paidByGuest.get(guest.id) ?? 0)
      ) {
        paymentDue.add(guest.id);
      }
    }
  }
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
      <CampaignActions
        event={event}
        guests={guests}
        active={active}
        now={now}
      />
      <div className={`inbox-layout ${selected ? "has-conversation" : ""}`}>
        <ConversationList
          guests={guests}
          conversations={inbox.conversations}
          paymentDue={paymentDue}
          loading={inbox.loading}
          selectedId={selected?.id}
          onSelect={inbox.select}
          now={now}
        />
        {selected ? (
          <ConversationPanel
            key={selected.id}
            event={event}
            guest={selected}
            inbox={inbox}
            canPayments={canPayments}
            ledger={ledger}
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
                "Busca un invitado para consultar su conversación o escribirle.",
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
