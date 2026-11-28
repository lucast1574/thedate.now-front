import { formatEventDate } from "@/lib/events/date";
import type { Event } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function DateNoticePreview({ event }: { event: Event }) {
  const i18n = useTranslator();
  const previous = event.dateChange;
  return (
    <div className="inbox-date-change">
      {previous && (
        <div>
          <small>{i18n("Fecha anterior")}</small>
          <span>
            {formatEventDate(previous.startAt, previous.timeZone, i18n)}
          </span>
        </div>
      )}
      <div>
        <small>{i18n(previous ? "Nueva fecha" : "Fecha actual")}</small>
        <strong>{formatEventDate(event.startAt, event.timeZone, i18n)}</strong>
      </div>
      <small>
        {i18n("Cada aviso incluye el enlace personal de la invitación.")}
      </small>
    </div>
  );
}
