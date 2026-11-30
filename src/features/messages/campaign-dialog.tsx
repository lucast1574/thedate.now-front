import type { ReactNode } from "react";
import ConfirmationDialog from "@/components/confirmation-dialog";
import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";

export default function CampaignDialog({
  title,
  busy,
  audience,
  submit,
  onClose,
  children,
}: {
  title: string;
  busy: boolean;
  audience?: { eventTitle: string; count: number };
  submit?: { label: string; enabled: boolean; onClick: () => void };
  onClose: () => void;
  children: ReactNode;
}) {
  const i18n = useTranslator();
  return (
    <ConfirmationDialog busy={busy} title={title} onClose={onClose}>
      <div className="inbox-campaign-body">
        {audience && (
          <div className="inbox-campaign-audience">
            <Icon name="lucide:users" />
            <div>
              <strong>{audience.eventTitle}</strong>
              <p>
                {i18n(
                  audience.count === 1
                    ? "Se enviará por WhatsApp a 1 invitado en un chat privado."
                    : "Se enviará por WhatsApp en chats privados a {v0} invitados.",
                  { v0: String(audience.count) },
                )}
              </p>
            </div>
          </div>
        )}
        {children}
        <div className="inbox-campaign-footer">
          <button
            className="quiet-button"
            type="button"
            data-dialog-cancel
            disabled={busy}
            onClick={onClose}
          >
            {i18n(submit ? "Cancelar" : "Cerrar")}
          </button>
          {submit && (
            <button
              className="office-button"
              type="button"
              disabled={!submit.enabled}
              onClick={submit.onClick}
            >
              <Icon name="lucide:send" />
              {submit.label}
            </button>
          )}
        </div>
      </div>
    </ConfirmationDialog>
  );
}
