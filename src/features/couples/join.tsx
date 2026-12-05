"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import Brand from "@/components/brand";
import Alert from "@/components/alert";
import AuthPanel from "@/features/studio/auth-panel";
import type { AccountFields, AuthMode, User } from "@/lib/events/types";
type Invite = {
  invitedBy?: string;
  email: string;
  eventTitle: string;
  kind: "wedding" | "general";
  studioUrl: string;
};
export default function Join({
  token,
  googleEnabled,
}: {
  token: string;
  googleEnabled: boolean;
}) {
  const i18n = useTranslator();

  const router = useRouter();
  const [invite, setInvite] = useState<Invite | null>(null),
    [user, setUser] = useState<User | null>(null),
    [message, setMessage] = useState(""),
    [accepted, setAccepted] = useState(false),
    [eventId, setEventId] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([
      api<Invite>(`/api/join/${token}`, undefined, undefined, i18n),
      api<User>("/api/session", undefined, undefined, i18n).catch(() => null),
    ])
      .then(async ([i, u]) => {
        if (!active) return;
        setInvite(i);
        setUser(u);
        if (u?.email === i.email) {
          setBusy(true);
          try {
            const result = await api<{ eventId: string }>(
              `/api/join/${token}`,
              "POST",
              undefined,
              i18n,
            );
            router.replace(`/editor/${encodeURIComponent(result.eventId)}`);
          } catch (e) {
            if (active) setMessage((e as Error).message);
          } finally {
            if (active) setBusy(false);
          }
        }
      })
      .catch(() => {
        if (active) setMessage(i18n("Esta invitación ya no está disponible."));
      });
    return () => {
      active = false;
    };
  }, [token, router, i18n]);
  async function signIn(fields: AccountFields, mode: AuthMode) {
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ user: User }>(
        "/api/session",
        "POST",
        {
          ...fields,
          action: mode,
          role: "user",
          inviteToken: token,
        },
        i18n,
      );
      setUser(result.user);
      if (result.user.email === invite?.email) await accept();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function accept() {
    setBusy(true);
    setMessage("");
    try {
      const result = await api<{ eventId: string }>(
        `/api/join/${token}`,
        "POST",
        undefined,
        i18n,
      );
      setEventId(result.eventId);
      setAccepted(true);
      router.replace(`/editor/${encodeURIComponent(result.eventId)}`);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const wedding = invite?.kind === "wedding";
  return (
    <main className={`office ${wedding ? "office-wedding" : "office-general"}`}>
      <header className="office-header">
        <a href={wedding ? "https://save.thedate.now" : "https://thedate.now"}>
          <Brand wedding={wedding} />
        </a>
      </header>
      <section
        className="join-intro"
        aria-label={i18n("Invitación para colaborar")}
      >
        {invite && (
          <p className="join-summary">
            {invite.invitedBy
              ? i18n("{v0} te invitó a colaborar en", { v0: invite.invitedBy })
              : i18n("Te invitaron a colaborar en")}{" "}
            <strong>{invite.eventTitle}</strong> {i18n("con")}{" "}
            <strong>{invite.email}</strong>
            {i18n(
              ". Tendrás acceso al diseño, invitados y mesas de este evento.",
            )}
          </p>
        )}
        {(!invite || user) && <Alert>{message}</Alert>}
        {accepted && (
          <a
            className="office-button"
            href={`${invite?.studioUrl}/?event=${encodeURIComponent(eventId)}`}
          >
            {i18n("Entrar al evento ↗")}
          </a>
        )}
        {invite &&
          !accepted &&
          (!user ? (
            <AuthPanel
              context="invitation"
              key={invite.email}
              wedding={wedding}
              googleEnabled={googleEnabled}
              busy={busy}
              error={message}
              initialEmail={invite.email}
              googleNext={`/join/${token}`}
              onClearError={() => setMessage("")}
              onSignIn={signIn}
            />
          ) : (
            <>
              <p>
                {i18n("Sesión:")} {user.email}
              </p>
              {user.email === invite.email ? (
                <button
                  className="office-button"
                  disabled={busy}
                  onClick={() => void accept()}
                >
                  {i18n("Aceptar acceso a este evento")}
                </button>
              ) : (
                <button
                  className="office-button"
                  onClick={() =>
                    void api("/api/session", "DELETE", undefined, i18n).then(
                      () => setUser(null),
                    )
                  }
                >
                  {i18n("Entrar con el correo invitado")}
                </button>
              )}
            </>
          ))}
      </section>
    </main>
  );
}
