import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { loadSource } from "./support/load-source.cjs";

const options = { globals: { crypto } };
const { invitationTemplates } = loadSource(
  "src/lib/events/template-catalog.ts",
);
const { templateSequence } = loadSource(
  "src/features/designer/template-sequence.ts",
  options,
);
const { countdownParts, padCountdown } = loadSource(
  "src/lib/events/countdown.ts",
);
const { visibleInvitationSection } = loadSource(
  "src/lib/events/section-visibility.ts",
);
const { default: Surface } = loadSource(
  "src/components/flyer-surface.tsx",
  options,
);

test("countdownParts computes days, hours, minutes, seconds and finished state", () => {
  const now = Date.parse("2027-06-01T12:00:00Z");
  const startAt = "2027-06-12T15:30:45Z";
  const parts = countdownParts(startAt, now);
  assert.deepEqual(parts, {
    days: 11,
    hours: 3,
    minutes: 30,
    seconds: 45,
    finished: false,
    preview: false,
  });
  assert.equal(padCountdown(3), "03");
  assert.equal(countdownParts("2027-05-01T00:00:00Z", now).finished, true);
  assert.equal(countdownParts(undefined, now).preview, true);
});

test("Jardín de azalea builds all 10 editorial wedding sections with live countdown and default adults-only section", () => {
  const azalea = invitationTemplates().find(
    (t) => t.id === "wedding-flyer-azalea",
  );
  assert.ok(azalea);
  assert.equal(azalea.accent, "#385542");
  assert.equal(azalea.background, "#f2e9db");
  const event = {
    id: "wed-1",
    kind: "wedding",
    title: "Yobani & Ana",
    description: "",
    photoKeys: [],
    accentColor: "#385542",
    template: "classic",
    designMode: "flyer",
    sections: [],
    location: "Hacienda Las Azaleas",
    mapUrl: "https://www.google.com/maps/@-12.1,-77.2,16z",
    startAt: "2027-06-12T21:00:00Z",
    timeZone: "America/Lima",
  };
  const pages = templateSequence(azalea, event);
  assert.equal(pages.length, 10);
  assert.deepEqual(
    pages.map((p) => p.heading),
    [
      "Portada",
      "Nuestra historia",
      "Nuestros momentos",
      "Nos casamos",
      "Fecha y hora",
      "Ubicación",
      "Dress code",
      "Lista de regalos",
      "Solo adultos",
      "Confirmación de asistencia",
    ],
  );
  // Cover has photo + couple names + wedding date
  const coverEls = pages[0].canvas.elements;
  assert.ok(coverEls.some((e) => e.type === "image" && e.photoKey === "template-photo"));
  assert.ok(coverEls.some((e) => e.binding === "couple_names"));
  assert.ok(coverEls.some((e) => e.binding === "event_date"));
  // Section 5 has date + countdown + photo + calendar
  const dateEls = pages[4].canvas.elements;
  assert.ok(dateEls.some((e) => e.binding === "event_date"));
  assert.ok(dateEls.some((e) => e.binding === "countdown"));
  assert.ok(dateEls.some((e) => e.type === "image" && e.photoKey === "template-photo"));
  // Section 6 combines location + map
  const placeEls = pages[5].canvas.elements;
  assert.ok(placeEls.some((e) => e.binding === "location"));
  assert.ok(placeEls.some((e) => e.binding === "map"));
  // Section 7 defaults to Elegante + suit/dress silhouette icon
  const dress = pages[6].canvas.elements.find((e) => e.binding === "dress_code");
  assert.ok(dress.text.startsWith("Elegante"));
  assert.equal(dress.dressIcon, "lucide:shirt");
  // Section 9 (No kids) is visible by default without requiring celebration.restrictionText
  assert.equal(visibleInvitationSection(pages[8], event), true);
  // Countdown renders live units in FlyerSurface
  const html = renderToStaticMarkup(
    createElement(Surface, {
      canvas: pages[4].canvas,
      event,
      photoURL: () => "",
    }),
  );
  assert.ok(html.includes("flyer-countdown"));
  assert.ok(html.includes("Días"));
  assert.ok(html.includes("Horas"));
});
