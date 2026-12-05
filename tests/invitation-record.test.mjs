import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./support/load-source.cjs";

const loadRecord = (tab = "invitation") =>
  loadSource("src/features/designer/invitation-record.tsx", {
    mocks: {
      "next/navigation": {
        useRouter: () => ({ push: () => {} }),
        useSearchParams: () => new URLSearchParams({ tab }),
      },
      "./use-active-invitation": {
        useActiveInvitation: () => ({
          events: [],
          selected: undefined,
          error: "",
        }),
      },
      "next/link": {
        default: ({ children, ...props }) =>
          React.createElement("a", props, children),
      },
      "./design-preview": {
        default: ({ downloadable }) =>
          React.createElement("section", { "data-downloadable": downloadable }),
      },
    },
  }).default;

test("both invitation records keep account navigation and event records without edit actions", () => {
  for (const kind of ["general", "wedding"]) {
    const markup = renderToStaticMarkup(
      React.createElement(loadRecord(), {
        user: { id: "owner", name: "Ana", role: "user" },
        event: {
          id: "past event",
          kind,
          paymentStatus: "paid",
          ownerId: "owner",
          title: "Una celebración especial",
          startAt: "2020-06-10T18:00:00Z",
          timeZone: "America/Bogota",
        },
      }),
    );
    assert.match(markup, /workspace-sidebar/);
    assert.match(markup, /href="\/profile"/);
    assert.match(markup, /href="\/support"/);
    assert.equal((markup.match(/href="\/"/g) || []).length >= 2, true);
    for (const title of ["Invitación", "Invitados", "Mesas", "Regalos"]) {
      assert.ok(markup.includes(title));
    }
    assert.doesNotMatch(markup, /href="\/manager\/|Enviar respuesta/);
    assert.match(markup, /href="\/editor\/past%20event\?tab=guests"/);
    assert.match(markup, /data-downloadable="true"/);
    assert.match(markup, /Agradecimiento/);
    assert.match(markup, /Una celebración especial/);
    assert.doesNotMatch(
      markup,
      /<form|Guardar cambios|Editar invitación|Cerrar sesión|cerrad|caduc|vencid/i,
    );
  }
});

test("direct record links select the requested section without showing the planning workspace", () => {
  for (const initialTab of ["guests", "tables", "gifts", "sent-messages"]) {
    const markup = renderToStaticMarkup(
      React.createElement(loadRecord(initialTab), {
        user: { id: "owner", name: "Ana", role: "user" },
        event: {
          id: "past",
          kind: "general",
          title: "Celebración",
          startAt: "2020-01-01",
          timeZone: "UTC",
        },
      }),
    );
    const label = {
      guests: "Invitados",
      tables: "Mesas",
      gifts: "Regalos",
      "sent-messages": "Mensajes enviados",
    }[initialTab];
    assert.ok(markup.includes(`aria-label="${label}"`));
    assert.match(markup, /aria-pressed="true"/);
    assert.match(
      markup,
      /href="\/" aria-current="page"[^>]*>.*Mis invitaciones/,
    );
    assert.equal((markup.match(/aria-current="page"/g) ?? []).length, 1);
    assert.doesNotMatch(
      markup,
      /Añadir invitado|Enviar invitaciones|Asignar automáticamente|Guardar cambios/,
    );
  }
});
