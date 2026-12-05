"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useRecordSnapshot } from "@/features/manager/records/use-record-snapshot";
import { studioAPI as api } from "@/lib/api/client";
import Link from "next/link";
import Icon from "@/components/icon";
import WorkspaceSidebar from "@/features/studio/workspace-sidebar";
import type { Event, Guest, User } from "@/lib/events/types";
import { organizationEventDate } from "@/lib/events/organization-events";
import EventRecordDetails, {
  recordTab,
} from "@/features/manager/records/event-record-details";
import DesignPreview from "./design-preview";
import EventThankYou from "@/features/messages/event-thank-you";
import SentMessageRecord from "@/features/messages/sent-message-record";
import PaymentsWorkspace from "@/features/payments/payments-workspace";
import { useGuestPayments } from "@/features/payments/use-guest-payments";

export default function InvitationRecord({
  event,
  user,
}: {
  event: Event;
  user: User;
}) {
  const i18n = useTranslator();

  const params = useSearchParams();
  const manager = user.id === event.ownerId || user.role === "admin";
  const canViewPayments =
    manager && event.kind === "general" && event.admission?.enabled;
  const requested = recordTab(
    params.get("view") === "payments" ? "payments" : params.get("tab"),
  );
  const tab =
    requested === "payments" && !canViewPayments ? "invitation" : requested;
  const ledger = useGuestPayments(event.id, Boolean(canViewPayments));
  const loadGuests = useCallback(
    () =>
      api<Guest[]>(
        `/api/backend/events/${event.id}/guests`,
        undefined,
        undefined,
        i18n,
      ),
    [event.id, i18n],
  );
  const guests = useRecordSnapshot(loadGuests);
  const wedding = event.kind === "wedding";
  return (
    <div
      className={`office workspace ${wedding ? "office-wedding" : "office-general"}`}
    >
      <WorkspaceSidebar
        wedding={wedding}
        user={user}
        active={
          tab === "invitation" || tab === "sent-messages" ? "events" : tab
        }
        eventId={event.id}
        recordEvent={event}
      />
      <main className="workspace-content invitation-record">
        <header className="invitation-record-header">
          <Link className="invitation-record-back" href="/#eventos-pasados">
            <Icon name="lucide:arrow-left" /> {i18n("Mis invitaciones")}
          </Link>
          <p className="office-kicker">{i18n("Evento pasado")}</p>
          <h1>{event.title}</h1>
          <p className="invitation-record-date">
            {organizationEventDate(event, i18n)}
          </p>
          <nav aria-label={i18n("Datos de la celebración")}>
            {(
              [
                ["invitation", "layout", i18n("Invitación")],
                ["guests", "users", i18n("Invitados")],
                ["tables", "table", i18n("Mesas")],
                ["gifts", "lucide:gift", i18n("Regalos")],
                ["sent-messages", "lucide:send", i18n("Mensajes enviados")],
                ["payments", "lucide:banknote", i18n("Pagos")],
              ] as const
            )
              .filter(([value]) => value !== "payments" || canViewPayments)
              .map(([value, icon, label]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={tab === value}
                  onClick={() => {
                    if (tab === value) return;
                    const url = new URL(window.location.href);
                    url.searchParams.set("tab", value);
                    url.searchParams.delete("view");
                    window.history.pushState(null, "", url);
                  }}
                >
                  <Icon name={icon} /> {label}
                </button>
              ))}
          </nav>
        </header>
        {!event.isDemo && event.paymentStatus === "paid" && manager && (
          <EventThankYou event={event} guests={guests} />
        )}
        <div hidden={tab !== "invitation"}>
          <DesignPreview draft={event} downloadable />
        </div>
        <EventRecordDetails event={event} tab={tab} guests={guests} />
        {tab === "sent-messages" && (
          <SentMessageRecord
            event={event}
            guests={guests}
            guestId={params.get("guest")}
            onSelectGuest={(id) => {
              const url = new URL(window.location.href);
              url.searchParams.set("guest", id);
              window.history.replaceState(null, "", url);
            }}
          />
        )}
        {tab === "payments" && guests.data && (
          <div className="event-record-details">
            <PaymentsWorkspace
              event={event}
              guests={guests.data}
              ledger={ledger}
            />
          </div>
        )}
      </main>
    </div>
  );
}
