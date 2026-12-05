import { useTranslator } from "@/lib/i18n/react";
import { money, type Affiliate } from "@/lib/account/types";
import Icon from "@/components/icon";

export default function AffiliateBalances({
  data,
  professional,
}: {
  data: Affiliate;
  professional: boolean;
}) {
  const i18n = useTranslator();
  const pending = (data?.partnerEvents || [])
    .filter((e) => e.amount > e.credited)
    .sort((a, b) => Date.parse(a.availableAt) - Date.parse(b.availableAt));
  const next = pending[0];
  return (
    <div className="partner-balances">
      <article className="partner-available">
        <span>{i18n("Disponible para ti")}</span>
        <strong>{money(data.availableCents, i18n.locale)}</strong>
        <p>
          {professional
            ? i18n(
                "Puedes retirar tu saldo o usarlo en tu próxima celebración.",
              )
            : i18n("Solicita un retiro cuando alcances el mínimo.")}
        </p>
        {data.availableCents >= data.minimumWithdrawalCents ? (
          <a href="#retiro" className="office-button">
            {i18n("Retirar saldo")} <Icon name="arrow" />
          </a>
        ) : (
          <small>{i18n("Los retiros se habilitan desde US$10.")}</small>
        )}
      </article>
      <article className="partner-pending">
        <span>{i18n("En espera")}</span>
        <strong>{money(data.pendingCents || 0, i18n.locale)}</strong>
        <p>
          {next
            ? i18n("Próximo saldo disponible el {v0}.", {
                v0: new Date(next.availableAt).toLocaleDateString(i18n.locale, {
                  day: "numeric",
                  month: "long",
                }),
              })
            : i18n("No tienes comisiones pendientes.")}
        </p>
        <small>
          <Icon name="clock" />
          {i18n("Cada comisión se libera 7 días después del pago.")}
        </small>
      </article>
    </div>
  );
}
