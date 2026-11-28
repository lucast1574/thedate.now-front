import Alert from "@/components/alert";
import ConfirmationDialog from "@/components/confirmation-dialog";
import { formatEventDate } from "@/lib/events/date";
import type { Event } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function DateChangeConfirmation({
  event,
  draft,
  formId,
  busy,
  error,
  onClose,
}: {
  event: Event;
  draft: Event;
  formId: string;
  busy: boolean;
  error?: string;
  onClose: () => void;
}) {
  const i18n = useTranslator();
  return (
    <ConfirmationDialog
      title={i18n("Cambiar la fecha del evento")}
      busy={busy}
      onClose={onClose}
    >
      <div className="inbox-campaign-body">
        <strong>{event.title}</strong>
        <div className="inbox-date-change">
          <div>
            <small>{i18n("Fecha anterior")}</small>
            <span>{formatEventDate(event.startAt, event.timeZone, i18n)}</span>
          </div>
          <div>
            <small>{i18n("Nueva fecha")}</small>
            <strong>
              {formatEventDate(draft.startAt, draft.timeZone, i18n)}
            </strong>
          </div>
        </div>
        <p>
          {i18n(
            "Al confirmar, se reenviará automáticamente la invitación por WhatsApp a quienes ya la recibieron. El mensaje incluirá la nueva fecha y su enlace personal.",
          )}
        </p>
        <Alert>{error}</Alert>
        <div className="action-row">
          <button
            className="quiet-button"
            type="button"
            disabled={busy}
            data-dialog-cancel
            onClick={onClose}
          >
            {i18n("Cancelar")}
          </button>
          <button
            className="office-button"
            type="submit"
            form={formId}
            value="confirm-date-change"
            disabled={busy}
          >
            {i18n(busy ? "Guardando…" : "Cambiar fecha y reenviar")}
          </button>
        </div>
      </div>
    </ConfirmationDialog>
  );
}
