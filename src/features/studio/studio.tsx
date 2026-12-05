"use client";
import { useTranslator } from "@/lib/i18n/react";

import { ColorMemoryProvider } from "@/components/color-memory";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Kind } from "@/lib/events/types";
import OwnEvents from "./own-events";
import AuthPanel from "./auth-panel";
import StudioHeader from "./studio-header";
import WorkspaceSidebar from "./workspace-sidebar";
import ProfessionalUpgrade from "./professional-upgrade";
import EventGallery from "./event-gallery";
import ProductAlternative from "./product-alternative";
import EventWorkspace from "./event-workspace";
import Alert from "@/components/alert";
import { useFeedback } from "./use-feedback";
import { useStudioSession } from "./use-studio-session";
import { useStudioEvents } from "./use-studio-events";
import { useEventActions } from "./use-event-actions";
export default function Studio({
  portal,
  googleEnabled = false,
  paymentsEnabled = false,
}: {
  portal: Kind;
  googleEnabled?: boolean;
  paymentsEnabled?: boolean;
}) {
  const i18n = useTranslator();

  const feedback = useFeedback(),
    session = useStudioSession(portal, feedback.setError),
    events = useStudioEvents(portal, session.user, feedback.setError);
  const actions = useEventActions(
    events.selected,
    events,
    session.user?.role === "admin" ||
      events.selected?.ownerId === session.user?.id,
  );
  const router = useRouter();
  const query = useSearchParams();
  const canCreate = !session.user?.sharedAccessOnly;
  const ownEvents = query.get("own") === "1";
  const creating = canCreate && query.get("new") === "1",
    wedding = portal === "wedding";
  function create() {
    events.createDraft();
    feedback.clear();
    router.push("/?new=1");
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent | undefined)?.submitter;
    const dateNoticeConfirmed =
      submitter?.getAttribute("value") === "confirm-invitation-change";
    await feedback.run(
      async () => {
        try {
          const created = await events.saveEvent(dateNoticeConfirmed);
          if (!created) {
            events.createDraft();
            router.push("/");
            return;
          }
          if (created.paymentStatus === "paid") {
            router.push(`/editor/${created.id}`);
            return;
          }
          router.push(`/?event=${created.id}`);
        } catch (err) {
          if (err instanceof Error && err.message === "Sign in required") {
            session.setUser(null);
            throw new Error(
              i18n(
                "Tu sesión ha vencido. Inicia sesión para guardar tu invitación.",
              ),
            );
          }
          throw err;
        }
      },
      events.selected
        ? i18n("Cambios guardados.")
        : i18n("Invitación guardada. Continúa con el pago para activarla."),
    );
  }
  if (!session.user)
    return (
      <main
        className={`office ${wedding ? "office-wedding" : "office-general"}`}
      >
        <StudioHeader wedding={wedding} />
        {session.loading ? (
          <p className="account-loading">{i18n("Abriendo tu estudio…")}</p>
        ) : (
          <AuthPanel
            wedding={wedding}
            googleEnabled={googleEnabled}
            googleNext={ownEvents ? "/?own=1" : "/"}
            personalCreation={ownEvents}
            busy={feedback.busy}
            error={feedback.error}
            onClearError={() => feedback.setError("")}
            onSignIn={async (fields, mode) => {
              await feedback.run(async () => {
                const user = await session.signIn(fields, mode);
                if (ownEvents && !user.sharedAccessOnly) create();
              });
            }}
          />
        )}
      </main>
    );
  return (
    <ColorMemoryProvider userId={session.user.id}>
      <main
        className={`office workspace ${wedding ? "office-wedding" : "office-general"}`}
      >
        <WorkspaceSidebar
          wedding={wedding}
          user={session.user}
          eventId={
            events.selected?.paymentStatus === "paid"
              ? events.selected.id
              : undefined
          }
        />
        <div className="workspace-content">
          {ownEvents ? (
            <OwnEvents
              user={session.user}
              wedding={wedding}
              onEnabled={(user) => {
                session.setUser(user);
                create();
              }}
            />
          ) : events.selected || creating ? (
            <EventWorkspace
              user={session.user}
              events={events}
              actions={actions}
              feedback={feedback}
              paymentsEnabled={paymentsEnabled}
              save={save}
            />
          ) : (
            <>
              <Alert>{feedback.error}</Alert>
              <Alert variant="success">{feedback.notice}</Alert>
              {canCreate && session.user.role === "user" && (
                <ProfessionalUpgrade
                  wedding={wedding}
                  onUpgrade={session.setUser}
                />
              )}
              <EventGallery
                user={session.user}
                portal={portal}
                events={events.events}
                loading={events.loading}
                onCreate={create}
              />
            </>
          )}
          {canCreate && <ProductAlternative wedding={wedding} footer />}
        </div>
      </main>
    </ColorMemoryProvider>
  );
}
