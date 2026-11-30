import Alert from "@/components/alert";
import ConfirmationDialog from "@/components/confirmation-dialog";
import { formatEventDate } from "@/lib/events/date";
import type { Event } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function InvitationChangeConfirmation({
  event,
  draft,
  changes,
  formId,
  busy,
  error,
  onClose,
}: {
  event: Event;
  draft: Event;
  changes: { date: boolean; location: boolean };
  formId: string;
  busy: boolean;
  error?: string;
  onClose: () => void;
}) {
  const i18n = useTranslator();
  return (
    <ConfirmationDialog
      title={i18n("Confirmar cambios y reenviar la invitación")}
      busy={busy}
      onClose={onClose}
    >
      <div className="inbox-campaign-body">
        <strong>{event.title}</strong>
        {changes.date && (
          <div className="inbox-date-change">
            <div>
              <small>{i18n("Fecha anterior")}</small>
              <span>
                {formatEventDate(event.startAt, event.timeZone, i18n)}
              </span>
            </div>
            <div>
              <small>{i18n("Nueva fecha")}</small>
              <strong>
                {formatEventDate(draft.startAt, draft.timeZone, i18n)}
              </strong>
            </div>
          </div>
        )}
        {changes.location && (
          <div className="inbox-date-change">
            <div>
              <small>{i18n("Ubicación anterior")}</small>
              <span>
                {(event.isVirtual ? event.virtualUrl : event.location) || "—"}
              </span>
            </div>
            <div>
              <small>{i18n("Nueva ubicación")}</small>
              <strong>
                {(draft.isVirtual ? draft.virtualUrl : draft.location) || "—"}
              </strong>
            </div>
          </div>
        )}
        <p>
          {i18n(
            "Quienes ya recibieron la invitación recibirán por WhatsApp el enlace actualizado y una nueva encuesta. Su respuesta volverá a Pendiente.",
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
            value="confirm-invitation-change"
            disabled={busy}
          >
            {i18n(busy ? "Guardando…" : "Guardar y reenviar")}
          </button>
        </div>
      </div>
    </ConfirmationDialog>
  );
}
