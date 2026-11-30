import { useState } from "react";
import Icon from "@/components/icon";
import Alert from "@/components/alert";
import { eventReadOnly } from "@/lib/events/event-closure";
import type { Event, Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import CampaignDialog from "./campaign-dialog";
import CampaignHistory from "./campaign-history";
import CampaignMessage from "./campaign-message";
import DateNoticePreview from "./date-notice-preview";
import { useCampaigns } from "./use-campaigns";

type CampaignMode = "compose" | "date_change" | "history";

export default function CampaignActions({
  event,
  guests,
  active,
  now,
}: {
  event: Event;
  guests: Guest[];
  active: boolean;
  now: number;
}) {
  const i18n = useTranslator();
  const { campaigns, loaded, loadError, create } = useCampaigns(
    event.id,
    active,
  );
  const [mode, setMode] = useState<CampaignMode | null>(null);
  const [kind, setKind] = useState<"broadcast" | "reminder">("broadcast");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [queued, setQueued] = useState(false);
  const dateChange = event.dateChange;
  const canSend = !eventReadOnly(event, now);
  const recipients = guests.filter(
    (guest) => guest.phone && guest.sendState !== "removing",
  );
  const invited = recipients.filter((guest) => guest.sentAt).length;
  const validDate = Number.isFinite(Date.parse(event.startAt));
  const canRemind =
    canSend && validDate && Boolean(event.publishedAt) && invited > 0;
  const revision = dateChange?.revision ?? 0;
  const notified = campaigns.some(
    (item) => item.kind === "date_change" && (item.revision ?? 0) === revision,
  );
  const canSendDate =
    canRemind && loaded && !event.dateNoticePendingAt && !notified;
  const dateNoticeLabel = dateChange?.locationChanged
    ? "Compartir la invitación actualizada"
    : "Avisar el cambio de fecha";
  const sendingKind = mode === "date_change" ? "date_change" : kind;
  const includesInvitation = sendingKind !== "broadcast";
  const count = includesInvitation ? invited : recipients.length;
  const history = mode === "history";
  const canSubmit =
    canSend &&
    count > 0 &&
    !busy &&
    (sendingKind === "date_change"
      ? canSendDate
      : includesInvitation
        ? canRemind
        : Boolean(text.trim()));

  function open(next: CampaignMode | null) {
    setError("");
    setQueued(false);
    setKind("broadcast");
    setMode(next);
  }

  async function send() {
    if (!mode || history || !canSubmit) return;
    setBusy(true);
    setError("");
    try {
      await create({
        kind: sendingKind,
        text: includesInvitation ? "" : text.trim(),
        expected: count,
        ...(includesInvitation
          ? { startAt: event.startAt, timeZone: event.timeZone, revision }
          : {}),
      });
      if (sendingKind === "broadcast") setText("");
      setKind("broadcast");
      setQueued(true);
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
        {canSend && recipients.length > 0 && (
          <button
            className="office-button inbox-new-message"
            type="button"
            aria-haspopup="dialog"
            onClick={() => open("compose")}
          >
            <Icon name="lucide:square-pen" /> {i18n("Nuevo mensaje para todos")}
          </button>
        )}
        {dateChange && canSendDate && (
          <button
            className="quiet-button"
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
        <CampaignDialog
          busy={busy}
          onClose={() => open(null)}
          title={i18n(
            history
              ? "Historial de envíos"
              : mode === "date_change"
                ? dateNoticeLabel
                : "Nuevo mensaje para todos",
          )}
          audience={history ? undefined : { eventTitle: event.title, count }}
          submit={
            history
              ? undefined
              : {
                  enabled: canSubmit,
                  label: i18n(
                    busy
                      ? "Preparando envío…"
                      : sendingKind === "reminder"
                        ? "Enviar recordatorio"
                        : includesInvitation
                          ? "Enviar aviso"
                          : "Confirmar envío",
                  ),
                  onClick: () => void send(),
                }
          }
        >
          {history ? (
            <CampaignHistory
              campaigns={campaigns}
              loaded={loaded}
              error={loadError}
              queued={queued}
            />
          ) : (
            <>
              {mode === "date_change" ? (
                <DateNoticePreview event={event} />
              ) : (
                <CampaignMessage
                  event={event}
                  reminder={kind === "reminder"}
                  canRemind={canRemind}
                  onReminderChange={(reminder) => {
                    setError("");
                    setKind(reminder ? "reminder" : "broadcast");
                  }}
                  text={text}
                  onTextChange={setText}
                  busy={busy}
                />
              )}
              {error && (
                <div role="alert">
                  <Alert>{error}</Alert>
                </div>
              )}
            </>
          )}
        </CampaignDialog>
      )}
    </>
  );
}
