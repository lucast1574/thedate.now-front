"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import ProductAlternative from "@/features/studio/product-alternative";
import StudioAccess from "@/features/studio/studio-access";
import WorkspaceSidebar from "@/features/studio/workspace-sidebar";
import { api } from "@/lib/api/client";
import type { User } from "@/lib/events/types";
export default function AccountShell({
  eventId,
  next,
  wedding,
  googleEnabled,
  admin = false,
  children,
  active = admin ? "admin" : "affiliates",
}: {
  eventId?: string;
  next?: string;
  wedding: boolean;
  googleEnabled: boolean;
  admin?: boolean;
  children: (
    user: User,
    update: (user: User) => void,
    signOut: () => Promise<void>,
  ) => ReactNode;
  active?:
    | "admin"
    | "profile"
    | "affiliates"
    | "support"
    | "guests"
    | "tables"
    | "gifts"
    | "messages"
    | "payments"
    | "collaboration";
}) {
  const i18n = useTranslator();

  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api<User>("/api/session", undefined, undefined, i18n)
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [i18n]);
  if (!user)
    return (
      <StudioAccess
        wedding={wedding}
        googleEnabled={googleEnabled}
        busy={busy}
        error={error}
        googleNext={next || `/${active}`}
        loadingMessage={loading ? i18n("Cargando tu cuenta…") : undefined}
        onClearError={() => setError("")}
        onSignIn={async (fields, mode) => {
          setBusy(true);
          try {
            const result = await api<{ user: User }>(
              "/api/session",
              "POST",
              {
                ...fields,
                action: mode,
                role: "user",
              },
              i18n,
            );
            setUser(result.user);
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      />
    );

  return (
    <main
      className={`office workspace ${wedding ? "office-wedding" : "office-general"}`}
    >
      <WorkspaceSidebar
        wedding={wedding}
        user={user}
        active={active}
        eventId={eventId}
      />
      <div className="workspace-content">
        {admin && user.role !== "admin" ? (
          <section className="account-content">
            <h1>{i18n("Acceso reservado.")}</h1>
            <p>
              {i18n(
                "Este panel requiere una cuenta administradora verificada.",
              )}
            </p>
            <Link href="/">{i18n("Volver a mis eventos")}</Link>
          </section>
        ) : (
          children(user, setUser, async () => {
            await api("/api/session", "DELETE", undefined, i18n);
            setUser(null);
          })
        )}
        {!user.sharedAccessOnly && (
          <ProductAlternative wedding={wedding} footer />
        )}
      </div>
    </main>
  );
}
