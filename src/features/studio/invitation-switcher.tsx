import { useTranslator } from "@/lib/i18n/react";
import Icon from "@/components/icon";
import { organizationEventDate } from "@/lib/events/organization-events";
import Listbox from "@/components/listbox";
import { useClock } from "@/components/use-clock";
import type { Event } from "@/lib/events/types";
import { eventReadOnly } from "@/lib/events/event-closure";
export default function InvitationSwitcher({
  events,
  selected,
  error,
  onSelect,
}: {
  events: Event[];
  selected?: Event;
  error?: string;
  onSelect: (event: Event) => void;
}) {
  const i18n = useTranslator();
  const now = useClock();

  const invitations = events.filter(
    (event) => !event.isDemo && !eventReadOnly(event, now),
  );
  const selectedId =
    invitations.find((event) => event.id === selected?.id)?.id ?? "";
  const minimum = eventReadOnly(selected, now) ? 1 : 2;
  if (invitations.length < minimum) return null;
  return (
    <div className="workspace-invitation">
      <span className="workspace-invitation-label">
        {i18n("Estás organizando")}
      </span>
      <Listbox
        aria-label={i18n("Cambiar invitación")}
        value={selectedId}
        renderLabel={(option, trigger) => {
          const event = invitations.find((item) => item.id === option.value);
          if (!event) return option.label;
          return (
            <span
              className={`invitation-choice ${trigger ? "invitation-choice-trigger" : ""}`}
            >
              {!trigger && (
                <span className="invitation-choice-icon">
                  <Icon name="mail" />
                </span>
              )}
              <span className="invitation-choice-text">
                <strong>{event.title}</strong>
                <small>
                  {organizationEventDate(event, i18n)}
                  {event.paymentStatus !== "paid"
                    ? i18n(" · Pendiente de pago")
                    : ""}
                </small>
              </span>
            </span>
          );
        }}
        onValueChange={(id) => {
          const event = invitations.find((item) => item.id === id);
          if (event && !eventReadOnly(event)) onSelect(event);
        }}
      >
        {!selectedId && (
          <option value="" disabled>
            {i18n("Elige tu invitación")}
          </option>
        )}
        {invitations.map((event) => (
          <option key={event.id} value={event.id}>
            {event.title}
            {event.paymentStatus !== "paid" ? i18n(" · Pendiente") : ""}
          </option>
        ))}
      </Listbox>
      {error && <small role="alert">{error}</small>}
    </div>
  );
}
