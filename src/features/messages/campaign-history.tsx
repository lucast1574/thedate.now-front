import Alert from "@/components/alert";
import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";
import type { MessageCampaign } from "./types";

export default function CampaignHistory({
  campaigns,
  loaded,
  error,
  queued,
}: {
  campaigns: MessageCampaign[];
  loaded: boolean;
  error: string;
  queued: boolean;
}) {
  const i18n = useTranslator();
  return (
    <>
      {queued && (
        <p role="status" className="inbox-campaign-queued">
          <Icon name="lucide:check" />
          {i18n("Envío en cola. Puedes seguir su progreso aquí.")}
        </p>
      )}
      <Alert>{error}</Alert>
      {!loaded && !error && <p role="status">{i18n("Cargando envíos…")}</p>}
      {loaded && !campaigns.length && (
        <p>{i18n("Todavía no hay envíos grupales.")}</p>
      )}
      <ol className="inbox-campaign-history">
        {campaigns.map((item) => (
          <li key={item.id}>
            <time dateTime={item.createdAt}>
              {new Date(item.createdAt).toLocaleString(i18n.locale)}
            </time>
            <p>{item.text}</p>
            <small>
              {i18n(
                "{v0} en cola · {v1} enviados · {v2} fallidos · {v3} por verificar",
                {
                  v0: String(item.pending + item.sending),
                  v1: String(item.sent),
                  v2: String(item.failed),
                  v3: String(item.uncertain),
                },
              )}
            </small>
          </li>
        ))}
      </ol>
    </>
  );
}
