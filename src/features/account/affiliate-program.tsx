import { useState } from "react";
import { useTranslator } from "@/lib/i18n/react";
import { api } from "@/lib/api/client";
import { money, type Affiliate, type Run } from "@/lib/account/types";
import Icon from "@/components/icon";

export default function AffiliateProgram({
  data,
  wedding,
  busy,
  run,
}: {
  data: Affiliate;
  wedding: boolean;
  busy: boolean;
  run: Run;
}) {
  const i18n = useTranslator();
  const [feedback, setFeedback] = useState("");
  const publicUrl = wedding
    ? "https://save.thedate.now/"
    : "https://thedate.now/";
  const shareUrl = data.joined
    ? `${publicUrl}?ref=${encodeURIComponent(data.code)}`
    : publicUrl;
  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setFeedback(i18n("Enlace copiado."));
    } catch {
      setFeedback(i18n("Selecciona el enlace para copiarlo."));
    }
  }
  return (
    <section className="affiliate-sharing">
      <h2>{i18n("Recomienda TheDate")}</h2>
      <p>
        {i18n(
          "Comparte una muestra pública de TheDate con quien esté preparando su celebración.",
        )}
      </p>
      <label htmlFor="share-url">
        {data.joined ? i18n("Tu enlace de referidos") : i18n("Enlace público")}
      </label>
      <div className="affiliate-share-controls">
        <input
          id="share-url"
          readOnly
          value={shareUrl}
          onFocus={(event) => event.currentTarget.select()}
        />
        <button
          type="button"
          className="office-button"
          onClick={() => void copy()}
        >
          <Icon name="lucide:copy" />
          {i18n("Copiar enlace")}
        </button>
      </div>
      {feedback && <p role="status">{feedback}</p>}
      <div className="affiliate-reward">
        <p>
          {i18n(
            "Recibe {v0} por la primera compra directa elegible de cada persona nueva que se registre desde tu enlace.",
            { v0: money(data.rewardCents, i18n.locale) },
          )}
        </p>
        <small>
          {i18n(
            "El saldo se libera a los 7 días. Las devoluciones ajustan la comisión y el mínimo de retiro es de {v0}.",
            { v0: money(data.minimumWithdrawalCents, i18n.locale) },
          )}
        </small>
        {!data.joined && (
          <button
            type="button"
            className="office-button"
            disabled={busy}
            onClick={() => {
              setFeedback("");
              void run(
                () =>
                  api("/api/backend/affiliates/join", "POST", undefined, i18n),
                i18n("Enlace de referidos activado."),
              );
            }}
          >
            {i18n("Activar mi enlace de referidos")}
          </button>
        )}
      </div>
    </section>
  );
}
