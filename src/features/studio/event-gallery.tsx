import Link from "next/link";
import { useEffect } from "react";
import Icon from "@/components/icon";
import { useClock } from "@/components/use-clock";
import { eventReadOnly } from "@/lib/events/event-closure";
import { hasInvitationCourtesy } from "@/lib/events/courtesy";
import { galleryEvents } from "@/lib/events/studio-gallery";
import type { Event, Kind, User } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import CourtesyNotice from "./courtesy-notice";
import EventGalleryCard from "./event-gallery-card";
import ProfessionalUpgrade from "./professional-upgrade";
import { useEventRecency } from "./use-event-recency";

export default function EventGallery({
  events,
  user,
  portal,
  loading,
  onCreate,
  onUpgrade,
}: {
  events: Event[];
  user: User;
  portal: Kind;
  loading: boolean;
  onCreate: () => void;
  onUpgrade: (user: User) => void;
}) {
  const i18n = useTranslator();
  const lastOpened = useEventRecency(user.id, portal);
  const all = galleryEvents(events, user, portal, lastOpened);
  const pending = all.filter((e) => !e.isDemo && e.paymentStatus !== "paid");
  const now = useClock(30_000);
  const finished = all.filter(
    (event) => event.paymentStatus === "paid" && eventReadOnly(event, now),
  );
  const items = all.filter(
    (event) =>
      event.isDemo ||
      (event.paymentStatus === "paid" && !eventReadOnly(event, now)),
  );
  const wedding = portal === "wedding";
  const canCreate = !user.sharedAccessOnly;
  const count = items.length + finished.length;
  const hasPast = finished.length > 0;
  useEffect(() => {
    if (!loading && hasPast && window.location.hash === "#eventos-pasados") {
      document.getElementById("eventos-pasados")?.scrollIntoView();
    }
  }, [loading, hasPast]);

  return (
    <section className="workspace-gallery">
      <header className="gallery-heading">
        <div>
          <h1>
            {canCreate
              ? i18n("Mis invitaciones")
              : i18n("Invitaciones compartidas")}
          </h1>
          <p role="status">
            {loading
              ? i18n("Preparando tu galería…")
              : i18n(count === 1 ? "{v0} invitación" : "{v0} invitaciones", {
                  v0: new Intl.NumberFormat(i18n.locale).format(count),
                })}
          </p>
        </div>
        {canCreate && (
          <button type="button" className="gallery-create" onClick={onCreate}>
            <Icon name="plus" />
            {wedding ? i18n("Crear una boda") : i18n("Crear un evento")}
          </button>
        )}
      </header>
      {pending.length > 0 && (
        <section className="gallery-pending">
          <h2>{i18n("Compras pendientes")}</h2>
          <p>{i18n("Conservamos tu diseño hasta que completes el pago.")}</p>
          <ul>
            {pending.map((event) => (
              <li key={event.id}>
                <Link href={`/?event=${encodeURIComponent(event.id)}`}>
                  {i18n("Continuar con")} {event.title}
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {hasInvitationCourtesy(events, user.id) && <CourtesyNotice />}
      {!loading &&
        (items.length ? (
          <div className="invitation-grid">
            {items.map((event) => (
              <EventGalleryCard key={event.id} event={event} user={user} />
            ))}
          </div>
        ) : !finished.length ? (
          <p className="gallery-empty">
            {canCreate
              ? i18n("Crea tu primera invitación para empezar.")
              : i18n("Por ahora no tienes eventos compartidos.")}
          </p>
        ) : null)}
      {!loading && finished.length > 0 && (
        <section
          id="eventos-pasados"
          className="gallery-past"
          aria-labelledby="past-events-title"
        >
          <h2 id="past-events-title">{i18n("Eventos pasados")}</h2>
          <div className="invitation-grid">
            {finished.map((event) => (
              <EventGalleryCard key={event.id} event={event} user={user} />
            ))}
          </div>
        </section>
      )}
      {canCreate && user.role === "user" && (
        <ProfessionalUpgrade wedding={wedding} onUpgrade={onUpgrade} />
      )}
    </section>
  );
}
