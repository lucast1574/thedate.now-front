import { useState } from "react";
import ConfirmationDialog from "@/components/confirmation-dialog";
import Icon from "@/components/icon";
import Alert from "@/components/alert";
import { eventReadOnly } from "@/lib/events/event-closure";
import type { Event, Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import CampaignHistory from "./campaign-history";
import DateNoticePreview from "./date-notice-preview";
import { useCampaigns } from "./use-campaigns";

type Mode = "broadcast" | "date_change" | "history";

export default function CampaignActions({
  event,
  guests,
  active,
}: {
  event: Event;
  guests: Guest[];
  active: boolean;
}) {
  const i18n = useTranslator();
  const { campaigns, loaded, loadError, create } = useCampaigns(
    event.id,
    active,
  );
  const [mode, setMode] = useState<Mode | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dateChange = event.dateChange;
  const eligible = guests.filter((guest) => Boolean(guest.phone));
  const invited = eligible.filter((guest) => Boolean(guest.sentAt)).length;
  const canSend = !eventReadOnly(event);
  const canSendDate =
    canSend &&
    Boolean(event.publishedAt) &&
    invited > 0 &&
    !event.dateNoticePendingAt;
  const revision = dateChange?.revision ?? 0;
  const notified = campaigns.some(
    (item) => item.kind === "date_change" && (item.revision ?? 0) === revision,
  );
  const dateNoticeLabel = dateChange?.locationChanged
    ? "Compartir la invitación actualizada"
    : dateChange
      ? "Avisar el cambio de fecha"
      : "Compartir fecha e invitación";
  const date = mode === "date_change";
  const count = date ? invited : eligible.length;

  function open(next: Mode | null) {
    setError("");
    setMode(next);
  }

  async function send() {
    if (busy || !mode || mode === "history") return;
    const content = date ? "" : text.trim();
    setBusy(true);
    setError("");
    try {
      await create({
        kind: mode,
        text: content,
        expected: count,
        ...(date
          ? {
              startAt: event.startAt,
              timeZone: event.timeZone,
              revision,
            }
          : {}),
      });
      if (!date) setText("");
      setMode("history");
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {event.dateNoticePendingAt && !notified && (
        <p role="status">
          {i18n(
            "El reenvío de la invitación se está preparando automáticamente.",
          )}
        </p>
      )}
      <div className="inbox-campaign-actions">
        {canSend && eligible.length > 0 && (
          <button
            className="quiet-button"
            type="button"
            onClick={() => open("broadcast")}
          >
            <Icon name="lucide:send" /> {i18n("Enviar a todos")}
          </button>
        )}
        {canSendDate && loaded && !notified && (
          <button
            className={dateChange ? "office-button" : "quiet-button"}
            type="button"
            onClick={() => open("date_change")}
          >
            <Icon name="lucide:calendar-clock" /> {i18n(dateNoticeLabel)}
          </button>
        )}
        <button
          className="quiet-button"
          type="button"
          onClick={() => open("history")}
        >
          <Icon name="lucide:clock" /> {i18n("Historial de envíos")}
        </button>
      </div>
      {mode && (
        <ConfirmationDialog
          busy={busy}
          onClose={() => open(null)}
          title={i18n(
            mode === "history"
              ? "Historial de envíos"
              : date
                ? dateNoticeLabel
                : "Enviar a todos",
          )}
        >
          <div className="inbox-campaign-body">
            <strong>{event.title}</strong>
            {mode === "history" ? (
              <CampaignHistory
                campaigns={campaigns}
                loaded={loaded}
                error={loadError}
              />
            ) : (
              <>
                <p>
                  {i18n(
                    "Se enviará por WhatsApp en chats privados a {v0} invitados.",
                    { v0: String(count) },
                  )}
                </p>
                {date ? (
                  <DateNoticePreview event={event} />
                ) : (
                  <label>
                    {i18n("Mensaje de WhatsApp")}
                    <textarea
                      name="message"
                      autoComplete="off"
                      value={text}
                      onChange={(event) => setText(event.target.value)}
                      maxLength={4000}
                      rows={5}
                      disabled={busy}
                    />
                  </label>
                )}
                {date && !count && (
                  <p>{i18n("Todavía nadie recibió la invitación.")}</p>
                )}
                {date && notified && (
                  <p>{i18n("Este aviso ya está en el historial de envíos.")}</p>
                )}
                <Alert>{error}</Alert>
              </>
            )}
            <div className="action-row">
              <button
                className="quiet-button"
                type="button"
                data-dialog-cancel
                disabled={busy}
                onClick={() => open(null)}
              >
                {i18n(mode === "history" ? "Cerrar" : "Cancelar")}
              </button>
              {mode !== "history" && (
                <button
                  className="office-button"
                  type="button"
                  disabled={
                    busy ||
                    !canSend ||
                    !count ||
                    (date ? !canSendDate || notified : !text.trim())
                  }
                  onClick={() => void send()}
                >
                  {i18n(busy ? "Preparando envío…" : "Confirmar envío")}
                </button>
              )}
            </div>
          </div>
        </ConfirmationDialog>
      )}
    </>
  );
}
