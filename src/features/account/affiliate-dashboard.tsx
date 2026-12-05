"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api/client";
import { type Affiliate } from "@/lib/account/types";
import type { User } from "@/lib/events/types";
import AffiliateBalances from "./affiliate-balances";
import AffiliateProgram from "./affiliate-program";
import AffiliateWithdrawal from "./affiliate-withdrawal";
import AffiliateActivity from "./affiliate-activity";
import Alert from "@/components/alert";
import Icon from "@/components/icon";
export default function AffiliateDashboard({
  user,
  wedding,
}: {
  user: User;
  wedding: boolean;
}) {
  const i18n = useTranslator();
  const professional = user.role === (wedding ? "planner" : "organizer");

  const [data, setData] = useState<Affiliate | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    api<Affiliate>("/api/backend/affiliates", undefined, undefined, i18n)
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [i18n]);
  async function run(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setError("");
    try {
      await action();
      setData(
        await api<Affiliate>(
          "/api/backend/affiliates",
          undefined,
          undefined,
          i18n,
        ),
      );
      setNotice(message);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="account-content partner-page">
      <header className="partner-heading">
        <div>
          <h1>
            {professional
              ? i18n("Tu saldo profesional")
              : i18n("Comparte TheDate")}
          </h1>
        </div>
        {professional && !user.sharedAccessOnly && (
          <Link href="/?new=1" className="office-button">
            <Icon name="plus" />
            {wedding ? i18n("Crear boda") : i18n("Crear evento")}
          </Link>
        )}
      </header>
      <Alert>{error}</Alert>
      <Alert variant="success">{notice}</Alert>
      {!data ? (
        error ? (
          <button
            className="office-button"
            disabled={busy}
            onClick={() => void run(async () => {}, "")}
          >
            {busy ? i18n("Cargando…") : i18n("Reintentar")}
          </button>
        ) : (
          <p role="status">{i18n("Cargando tu saldo…")}</p>
        )
      ) : (
        <>
          <AffiliateProgram
            data={data}
            wedding={wedding}
            busy={busy}
            run={run}
          />
          {(professional || data.joined) && (
            <>
              <AffiliateBalances data={data} professional={professional} />
              {professional && (
                <section
                  className="partner-benefit"
                  aria-label={i18n("Cómo ganas comisiones")}
                >
                  <div className="partner-benefit-amount">
                    <Icon name="sparkle" />
                    <strong>{wedding ? "US$5" : "US$2"}</strong>
                    <span>
                      {i18n("para ti por cada")}{" "}
                      {wedding ? i18n("boda") : i18n("evento")}
                    </span>
                  </div>
                  <div>
                    <h2>{i18n("Tú creas, tú pagas, tú gestionas.")}</h2>
                    <p>
                      {i18n("Paga")}{" "}
                      {wedding
                        ? i18n("US$20 por boda")
                        : i18n("US$10 por evento")}{" "}
                      {i18n("desde tu cuenta y añade a")}{" "}
                      {wedding ? i18n("la pareja") : i18n("tus clientes")}{" "}
                      {i18n("para colaborar. Tu comisión es privada.")}
                    </p>
                    <small>
                      {i18n(
                        "Solo pagos reales con Stripe. Sin comisión en pagos con saldo, pruebas o cortesías; las devoluciones ajustan el beneficio.",
                      )}
                    </small>
                  </div>
                </section>
              )}
              <div className="partner-section-heading">
                <h2>{i18n("Tu actividad")}</h2>
                {professional && (
                  <span>
                    {data.managedEvents || 0}{" "}
                    {wedding
                      ? data.managedEvents === 1
                        ? i18n("boda gestionada")
                        : i18n("bodas gestionadas")
                      : data.managedEvents === 1
                        ? i18n("evento gestionado")
                        : i18n("eventos gestionados")}
                  </span>
                )}
              </div>
              <AffiliateActivity professional={professional} data={data} />
              <AffiliateWithdrawal
                busy={busy}
                available={data.availableCents}
                run={run}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
