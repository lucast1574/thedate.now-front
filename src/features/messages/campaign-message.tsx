import Icon from "@/components/icon";
import { formatEventDate } from "@/lib/events/date";
import type { Event } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function CampaignMessage({
  event,
  reminder,
  canRemind,
  onReminderChange,
  text,
  onTextChange,
  busy,
}: {
  event: Event;
  reminder: boolean;
  canRemind: boolean;
  onReminderChange: (reminder: boolean) => void;
  text: string;
  onTextChange: (text: string) => void;
  busy: boolean;
}) {
  const i18n = useTranslator();
  return (
    <>
      {(canRemind || reminder) && (
        <div
          className="inbox-campaign-options"
          role="radiogroup"
          aria-label={i18n("Tipo de mensaje")}
        >
          <label>
            <input
              type="radio"
              name="campaign-message-kind"
              checked={!reminder}
              disabled={busy}
              onChange={() => onReminderChange(false)}
            />
            <Icon name="lucide:square-pen" />
            {i18n("Mensaje personalizado")}
          </label>
          <label>
            <input
              type="radio"
              name="campaign-message-kind"
              checked={reminder}
              disabled={busy || !canRemind}
              onChange={() => onReminderChange(true)}
            />
            <Icon name="lucide:calendar-clock" />
            {i18n("Recordatorio del evento")}
          </label>
        </div>
      )}
      {reminder ? (
        <div className="inbox-date-change">
          <p>
            {i18n(
              "Te recordamos que nuestra celebración será el {v0}. Abre tu invitación para ver los detalles.",
              {
                v0: formatEventDate(event.startAt, event.timeZone, i18n),
              },
            )}
          </p>
          <small>
            {i18n("Cada aviso incluye el enlace personal de la invitación.")}
          </small>
        </div>
      ) : (
        <CampaignMessageText
          text={text}
          onTextChange={onTextChange}
          busy={busy}
        />
      )}
    </>
  );
}

export function CampaignMessageText({
  text,
  onTextChange,
  busy,
}: {
  text: string;
  onTextChange: (text: string) => void;
  busy: boolean;
}) {
  const i18n = useTranslator();
  return (
    <label className="inbox-campaign-message">
      <span>
        {i18n("Mensaje de WhatsApp")}
        <small>{text.length} / 4000</small>
      </span>
      <textarea
        name="message"
        autoComplete="off"
        placeholder={i18n("Escribe tu mensaje para los invitados…")}
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        maxLength={4000}
        rows={5}
        disabled={busy}
      />
    </label>
  );
}
