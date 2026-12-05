import Link from "next/link";
import { useState } from "react";
import Alert from "@/components/alert";
import { api } from "@/lib/api/client";
import type { User } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";

export default function OwnEvents({
  user,
  wedding,
  onEnabled,
}: {
  user: User;
  wedding: boolean;
  onEnabled: (user: User) => void;
}) {
  const i18n = useTranslator();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function enable() {
    if (!user.sharedAccessOnly) {
      onEnabled(user);
      return;
    }
    setBusy(true);
    setError("");
    try {
      onEnabled(
        await api<User>(
          "/api/backend/profile/own-events",
          "POST",
          undefined,
          i18n,
        ),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="account-content profile-page">
      <h1>
        {wedding ? i18n("Crea tu propia boda") : i18n("Crea tu propio evento")}
      </h1>
      {user.sharedAccessOnly && (
        <p>
          {i18n(
            "Puedes habilitar la creación de eventos con esta cuenta. Conservarás el acceso a tus invitaciones compartidas.",
          )}
        </p>
      )}
      <Alert>{error}</Alert>
      <div className="own-event-actions">
        <button
          type="button"
          className="office-button"
          onClick={() => void enable()}
          disabled={busy}
        >
          {user.sharedAccessOnly
            ? i18n("Activar eventos propios")
            : i18n("Crear invitación")}
        </button>
        <Link href="/">{i18n("Volver a mis eventos")}</Link>
      </div>
    </section>
  );
}
