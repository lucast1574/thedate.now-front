import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSource } from "./support/load-source.cjs";

const { invitationChanges } = loadSource(
  "src/lib/events/invitation-changes.ts",
);
const { default: Confirmation } = loadSource(
  "src/features/studio/invitation-change-confirmation.tsx",
);

const event = {
  title: "Fiesta",
  startAt: "2027-02-05T21:00:00Z",
  timeZone: "America/Lima",
  location: "Salón Norte",
  mapUrl: "https://maps.google.com/?q=norte",
};

test("date and venue changes require reconfirmation while unrelated edits do not", () => {
  const cases = [
    [{ title: "Nuevo título" }, false, false],
    [{ startAt: "2027-02-05T16:00:00-05:00" }, false, false],
    [{ startAt: "2027-02-05T21:00:22Z" }, false, false],
    [{ startAt: "2027-02-06T21:00:00Z" }, true, false],
    [{ timeZone: "America/Bogota" }, true, false],
    [{ location: "Salón Sur" }, false, true],
    [{ mapUrl: "https://maps.google.com/?q=sur" }, false, true],
    [
      { isVirtual: true, virtualUrl: "https://meet.example.com/room" },
      false,
      true,
    ],
  ];
  for (const [patch, date, location] of cases) {
    const changes = invitationChanges(event, { ...event, ...patch });
    assert.equal(changes.date, date);
    assert.equal(changes.location, location);
  }
  const virtual = {
    ...event,
    isVirtual: true,
    virtualUrl: "https://meet.example.com/room",
  };
  assert.equal(
    invitationChanges(virtual, {
      ...virtual,
      virtualUrl: "https://meet.example.com/new-room",
    }).location,
    true,
  );
});

test("both studios explain that each changed detail triggers a new WhatsApp poll and resets RSVP", () => {
  for (const kind of ["general", "wedding"]) {
    const previous = { ...event, kind };
    const next = { ...previous, location: "Salón Sur" };
    const markup = renderToStaticMarkup(
      React.createElement(Confirmation, {
        event: previous,
        draft: next,
        changes: invitationChanges(previous, next),
        formId: "studio-event",
        busy: false,
        onClose() {},
      }),
    );
    assert.match(markup, /Ubicación anterior/);
    assert.match(markup, /Salón Norte/);
    assert.match(markup, /Nueva ubicación/);
    assert.match(markup, /Salón Sur/);
    assert.match(markup, /WhatsApp.*nueva encuesta.*Pendiente/);
    assert.match(
      markup,
      /form="studio-event" value="confirm-invitation-change"/,
    );
    assert.doesNotMatch(markup, /Fecha anterior/);
  }
});
