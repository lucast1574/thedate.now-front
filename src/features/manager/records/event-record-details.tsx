import { useTranslator } from "@/lib/i18n/react";
import { useCallback } from "react";
import { api } from "@/lib/api/client";
import type { Event, Guest } from "@/lib/events/types";
import type { SeatingPlan } from "@/lib/events/seating";
import { useRecordSnapshot, type RecordSnapshot } from "./use-record-snapshot";
import RecordExport from "./record-export";
import RecordGuests from "./record-guests";
import RecordTables from "./record-tables";
import RecordGifts from "./record-gifts";

type RecordTab =
  "invitation" | "guests" | "tables" | "gifts" | "payments" | "sent-messages";

export function recordTab(value: string | null): RecordTab {
  if (value === "door") return "tables";
  if (value === "messages" || value === "sent-messages") return "sent-messages";
  return value === "guests" ||
    value === "tables" ||
    value === "gifts" ||
    value === "payments"
    ? value
    : "invitation";
}

export default function EventRecordDetails({
  event,
  tab,
  guests,
}: {
  event: Event;
  tab: RecordTab;
  guests: RecordSnapshot<Guest[]>;
}) {
  const i18n = useTranslator();
  const load = useCallback(
    () =>
      api<SeatingPlan>(
        `/api/backend/events/${event.id}/seating`,
        undefined,
        undefined,
        i18n,
      ),
    [event.id, i18n],
  );
  const plan = useRecordSnapshot(load);
  const error = guests.error || plan.error;
  return (
    <>
      <section
        className="event-record-details"
        aria-label={i18n("Regalos")}
        hidden={tab !== "gifts"}
      >
        <RecordGifts eventId={event.id} />
      </section>
      <section
        className="event-record-details"
        aria-label={tab === "tables" ? i18n("Mesas") : i18n("Invitados")}
        hidden={tab !== "guests" && tab !== "tables"}
      >
        {error ? (
          <div role="alert">
            <p>{error}</p>
            <button
              type="button"
              onClick={guests.error ? guests.retry : plan.retry}
            >
              {i18n("Volver a intentar")}
            </button>
          </div>
        ) : guests.data && plan.data ? (
          <>
            <RecordExport event={event} guests={guests.data} plan={plan.data} />
            {tab === "tables" && (
              <RecordTables guests={guests.data} plan={plan.data} />
            )}
            <div hidden={tab !== "guests"}>
              <RecordGuests guests={guests.data} plan={plan.data} />
            </div>
          </>
        ) : (
          <p role="status">{i18n("Cargando información…")}</p>
        )}
      </section>
    </>
  );
}
