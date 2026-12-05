import { useState } from "react";
import Alert from "@/components/alert";
import Icon from "@/components/icon";
import type { RecordSnapshot } from "@/features/manager/records/use-record-snapshot";
import type { Event, Guest } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import CampaignDialog from "./campaign-dialog";
import CampaignHistory from "./campaign-history";
import { CampaignMessageText } from "./campaign-message";
import { useCampaigns } from "./use-campaigns";

export default function EventThankYou({
  event,
  guests: { data: guests, error: guestError, retry },
}: {
  event: Event;
  guests: RecordSnapshot<Guest[]>;
}) {
  const i18n = useTranslator();
  const { campaigns, loaded, loadError, create } = useCampaigns(event.id, true);
  const campaign = campaigns.find((item) => item.kind === "thank_you");
  const count = guests?.filter(
    (guest) => guest.phone && guest.sendState !== "removing",
  ).length;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = Boolean(campaign && campaign.pending + campaign.sending > 0);
  const needsReview = Boolean(
    campaign && campaign.failed + campaign.uncertain > 0,
  );
  const canSend = Boolean(count && text.trim() && !busy && !loadError);
  const title = i18n("Agradecimiento");

  async function send() {
    if (!canSend || !count) return;
    setBusy(true);
    setError("");
    try {
      await create({ kind: "thank_you", text: text.trim(), expected: count });
      setText("");
      setOpen(false);
    } catch (failure) {
      setError((failure as Error).message);
      retry();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="event-thank-you" aria-label={title}>
      <div className="event-thank-you-copy">
        <span
          className="event-thank-you-icon"
          key={campaign ? "registered" : "available"}
        >
          <Icon
            name={
              campaign
                ? pending
                  ? "lucide:clock"
                  : needsReview
                    ? "lucide:info"
                    : "lucide:check"
                : "lucide:heart"
            }
          />
        </span>
        <div>
          <h2>{title}</h2>
          <p role="status">
            {i18n(
              campaign
                ? pending
                  ? "Agradecimiento en cola."
                  : needsReview
                    ? "Envío completado con incidencias."
                    : "Agradecimiento enviado."
                : loaded && count === 0
                  ? "Este evento no tiene invitados con WhatsApp."
                  : "Envía un último mensaje por WhatsApp a todos tus invitados.",
            )}
          </p>
          <Alert>{loadError || (!campaign && guestError)}</Alert>
          {!campaign && guestError && (
            <button type="button" className="quiet-button" onClick={retry}>
              {i18n("Volver a intentar")}
            </button>
          )}
        </div>
      </div>
      {(campaign || (loaded && Boolean(count))) && (
        <button
          className={campaign ? "quiet-button" : "office-button"}
          type="button"
          onClick={() => {
            setError("");
            setOpen(true);
          }}
          disabled={busy}
        >
          <Icon name={campaign ? "lucide:receipt-text" : "lucide:square-pen"} />
          {i18n(campaign ? "Ver envío" : "Escribir agradecimiento")}
        </button>
      )}
      {open && (
        <CampaignDialog
          title={title}
          busy={busy}
          onClose={() => setOpen(false)}
          audience={
            campaign || count === undefined
              ? undefined
              : { eventTitle: event.title, count }
          }
          submit={
            campaign
              ? undefined
              : {
                  enabled: canSend,
                  label: i18n(
                    busy ? "Preparando envío…" : "Enviar agradecimiento",
                  ),
                  onClick: () => void send(),
                }
          }
        >
          {campaign ? (
            <CampaignHistory
              campaigns={[campaign]}
              loaded
              error={loadError}
              queued={false}
            />
          ) : (
            <>
              <p>
                {i18n("Puedes enviar este mensaje una sola vez por evento.")}
              </p>
              <CampaignMessageText
                text={text}
                onTextChange={setText}
                busy={busy}
              />
              <Alert>{error || loadError}</Alert>
            </>
          )}
        </CampaignDialog>
      )}
    </section>
  );
}
