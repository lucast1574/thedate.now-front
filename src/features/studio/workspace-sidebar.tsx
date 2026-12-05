"use client";
import { useTranslator } from "@/lib/i18n/react";

import { useRouter } from "next/navigation";
import InvitationSwitcher from "./invitation-switcher";
import { useActiveInvitation } from "./use-active-invitation";
import { organizationEventHref } from "@/lib/events/organization-events";
import Link from "next/link";
import Brand from "@/components/brand";
import Icon from "@/components/icon";
import WorkspaceAccount from "./workspace-account";
import type { Event, User } from "@/lib/events/types";
import { useUnreadInbox } from "@/features/messages/use-unread-inbox";
import { useBrowserPush } from "@/features/messages/use-browser-push";
export default function WorkspaceSidebar({
  eventId,
  guard,
  wedding,
  user,
  active: tool = "events",
  recordEvent,
}: {
  eventId?: string;
  guard?: () => boolean;
  recordEvent?: Event;
  wedding: boolean;
  user: User;
  active?:
    | "events"
    | "profile"
    | "admin"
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

  const router = useRouter();
  const {
    events,
    selected: activeInvitation,
    error,
    closed,
  } = useActiveInvitation(user, wedding ? "wedding" : "general", eventId);
  const selected = recordEvent ?? activeInvitation;
  const active = recordEvent ? "events" : tool;
  const paid = selected?.paymentStatus === "paid" && !selected.isDemo;
  const messagesClosed = Boolean(recordEvent) || closed;
  useBrowserPush(user.id, wedding);
  const unread = useUnreadInbox(
    paid && !messagesClosed ? selected.id : undefined,
  );
  const unreadLabel = unread ? i18n("Mensajes sin leer") : undefined;
  const toolHref = (tool: string) =>
    paid ? organizationEventHref(selected, tool) : `/organizar?tool=${tool}`;
  return (
    <aside
      className="workspace-sidebar"
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("a") && guard && !guard())
          e.preventDefault();
      }}
    >
      <Link className="workspace-brand" href="/">
        <Brand wedding={wedding} />
      </Link>
      <InvitationSwitcher
        events={events}
        selected={selected}
        error={error}
        onSelect={(event) => {
          if (guard && !guard()) return;
          router.push(
            ["guests", "tables", "gifts", "messages", "payments"].includes(
              tool,
            ) &&
              !event.isDemo &&
              event.paymentStatus === "paid"
              ? organizationEventHref(
                  event,
                  tool === "payments" && event.kind === "wedding"
                    ? "messages"
                    : tool,
                )
              : event.isDemo || event.paymentStatus === "paid"
                ? `/editor/${encodeURIComponent(event.id)}`
                : `/?event=${encodeURIComponent(event.id)}`,
          );
        }}
      />
      <p className="workspace-label">
        {wedding ? i18n("TU ESTUDIO") : i18n("TU ESPACIO")}
      </p>
      <nav aria-label={i18n("Tu espacio")}>
        <Link href="/" aria-current={active === "events" ? "page" : undefined}>
          <Icon name="layout" />
          {i18n("Mis invitaciones")}
        </Link>
        {(
          [
            ["guests", "users", i18n("Invitados"), i18n("Lista y respuestas")],
            [
              "messages",
              "lucide:messages-square",
              i18n("Mensajes"),
              i18n("Lo que escriben tus invitados"),
            ],
            ["tables", "table", i18n("Mesas"), i18n("Distribución del evento")],
            [
              "gifts",
              "lucide:gift",
              i18n("Lista de regalos"),
              i18n("Quién regala cada detalle"),
            ],
          ] as const
        )
          .filter(([key]) => key !== "messages" || !messagesClosed)
          .map(([key, icon, title, hint]) => (
            <Link
              key={key}
              href={toolHref(key)}
              onNavigate={(navigation) => {
                if (!recordEvent) return;
                const target = new URL(toolHref(key), window.location.href);
                if (target.pathname !== window.location.pathname) return;
                navigation.preventDefault();
                if (target.search !== window.location.search)
                  window.history.pushState(null, "", target);
              }}
              aria-label={key === "messages" ? unreadLabel : undefined}
              aria-current={
                active === key || (key === "messages" && active === "payments")
                  ? "page"
                  : undefined
              }
            >
              <Icon name={icon} />
              <span>
                {title}
                <small>{hint}</small>
              </span>
              {key === "messages" && unread && (
                <span aria-hidden className="workspace-unread-dot" />
              )}
            </Link>
          ))}
        {(user.role === "admin" ||
          user.role === (wedding ? "planner" : "organizer")) && (
          <Link
            href="/compartir"
            aria-current={active === "collaboration" ? "page" : undefined}
          >
            <Icon name="users" />
            <span>
              {i18n("Celebraciones compartidas")}{" "}
              <small>
                {wedding
                  ? i18n("Diseña con tus parejas")
                  : i18n("Crea junto a tus clientes")}
              </small>
            </span>
          </Link>
        )}
        {user.role === (wedding ? "planner" : "organizer") && (
          <Link
            href="/affiliates"
            aria-current={active === "affiliates" ? "page" : undefined}
          >
            <Icon name="sparkle" />
            {i18n("Afiliados")}
          </Link>
        )}
        <Link
          href="/support"
          aria-current={active === "support" ? "page" : undefined}
        >
          <Icon name="ticket" />
          {i18n("Soporte")}
        </Link>
        {user.role === "admin" && (
          <Link
            href="/admin"
            aria-current={active === "admin" ? "page" : undefined}
          >
            <Icon name="table" />
            {i18n("Administración")}
          </Link>
        )}
      </nav>
      <WorkspaceAccount
        user={user}
        wedding={wedding}
        current={active === "profile"}
      />
    </aside>
  );
}
