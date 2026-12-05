import Link from "next/link";
import Icon from "@/components/icon";
import { invitationHost, validInvitationSlug } from "@/lib/events/domains";
import { eventReadOnly } from "@/lib/events/event-closure";
import { organizationEventDate } from "@/lib/events/organization-events";
import type { Event, User } from "@/lib/events/types";
import { useTranslator } from "@/lib/i18n/react";
import AnimatedContent from "./animated-content";
import DemoCover from "./demo-cover";
import InvitationThumbnail from "./invitation-thumbnail";

export default function EventGalleryCard({
  event,
  user,
}: {
  event: Event;
  user: User;
}) {
  const i18n = useTranslator();
  const id = encodeURIComponent(event.id);
  const editor = `/editor/${id}`;
  const readOnly = eventReadOnly(event);
  const owner = event.ownerId === user.id;
  const open = event.isDemo
    ? i18n("Probar el editor")
    : readOnly
      ? i18n("Consultar")
      : i18n("Editar diseño");
  const manage = i18n("Gestionar");
  const status = readOnly
    ? i18n("Terminada")
    : event.publishedAt
      ? i18n("Publicada")
      : i18n("Borrador");

  return (
    <article className="invitation-card">
      <Link
        href={editor}
        className="invitation-card-preview"
        aria-label={`${open} ${event.title}`}
      >
        {event.isDemo ? (
          <AnimatedContent className="invitation-demo-art">
            <DemoCover event={event} />
          </AnimatedContent>
        ) : (
          <InvitationThumbnail event={event} />
        )}
        <span className="invitation-card-open">
          {open} <Icon name="arrow" />
        </span>
      </Link>
      {!event.isDemo && !readOnly && (owner || user.role === "admin") && (
        <Link
          className="invitation-quick-edit"
          href={`/?event=${id}`}
          aria-label={i18n("Editar datos de {v0}", { v0: event.title })}
          title={i18n("Editar datos")}
        >
          <Icon name="lucide:pencil" />
        </Link>
      )}
      <div className="invitation-card-meta">
        <span className="card-status">
          {event.isDemo ? i18n("Invitación de demo") : status}
          {!event.isDemo && !owner && i18n(" · Compartida")}
        </span>
        <h2>{event.title}</h2>
        {event.isDemo ? (
          <p>{i18n("Prueba el editor con esta invitación de muestra.")}</p>
        ) : (
          <p>{organizationEventDate(event, i18n)}</p>
        )}
      </div>
      {!event.isDemo && !readOnly && (
        <div className="invitation-card-actions">
          <Link
            className="card-manage"
            href={`/manager/${id}`}
            aria-label={`${manage} ${event.title}`}
          >
            <Icon name="users" />
            {manage}
          </Link>
          {event.publishedAt && validInvitationSlug(event.slug) && (
            <a
              className="invitation-card-public-link"
              href={`https://${invitationHost(event.kind, event.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={i18n("Ver la invitación de {v0}", {
                v0: event.title,
              })}
            >
              {i18n("Ver invitación")} <Icon name="arrow" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
