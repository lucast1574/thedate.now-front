import { type Translator, spanishTranslator } from "@/lib/i18n/translator";
import { editableOrnaments } from "./editable-ornaments";
import { coverVariants } from "./template-identity-variants";
import { stageTemplate } from "./template-stage";
import { adaptTemplateCanvas } from "./adapt-template-content";
import { templateArt } from "./template-art-direction";
import { formatEventDate } from "@/lib/events/date";
import type { FlyerCanvas, FlyerElement } from "@/lib/events/flyer";
import type { InvitationTemplate } from "@/lib/events/template-catalog";
import { element } from "./flyer/canvas-model";
import { templateLayouts, type Box } from "./template-layouts";

const tint = (accent: string, bg: string) =>
  "#" +
  [1, 3, 5]
    .map((s) =>
      Math.round(
        parseInt(accent.slice(s, s + 2), 16) * 0.22 +
          parseInt(bg.slice(s, s + 2), 16) * 0.78,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

export type CoverContent = {
  title?: string;
  body?: string;
  photoKey?: string;
  startAt?: string;
  timeZone?: string;
};

export function templateCanvas(
  template: InvitationTemplate,
  content: CoverContent = {},
  i18n: Translator = spanishTranslator,
): FlyerCanvas {
  const layout = {
    ...templateLayouts[
      template.layout || (template.kind === "wedding" ? "floral" : "poster")
    ],
    ...coverVariants[template.id],
  };
  const elements: FlyerElement[] = [];
  const wedding = template.kind === "wedding";
  const azalea = template.layout === "azalea";
  const title =
    content.title || (wedding ? "Ana & Luis" : i18n("Celebremos juntos"));
  const body =
    content.body ||
    (wedding
      ? i18n("Un día para celebrar nuestra historia contigo.")
      : i18n("Una fecha para encontrarnos y celebrar lo que nos une."));

  function text(
    id: string,
    value: string,
    box: Box,
    patch: Partial<FlyerElement> = {},
  ) {
    const [x, y, width, height, fontSize, align = "center"] = box;
    const onCinema =
      layout.photoTreatment === "cinema" &&
      layout.photo &&
      y >= layout.photo[1] &&
      y + height <= layout.photo[1] + layout.photo[3];
    elements.push(
      element(
        "text",
        {
          id,
          x,
          y,
          width,
          height,
          text: value.slice(0, 2000),
          font: template.font,
          color: onCinema ? "#ffffff" : template.accent,
          fontSize,
          align,
          ...patch,
        },
        i18n,
      ),
    );
  }

  if (layout.monogram) {
    const initials = title
      .split(/\s*[&+]\s*|\s+y\s+/i)
      .map((part) => part.trim()[0])
      .filter(Boolean)
      .slice(0, 2)
      .join(" & ");
    text("initials", initials || title[0], [80, 160, 560, 290, 150], {
      ...(wedding
        ? {
            binding: "couple_names" as const,
            eventBound: true,
            nameFormat: "initials" as const,
          }
        : {}),
      color: tint(template.accent, template.background),
    });
  }
  text(
    "kicker",
    wedding ? i18n("NOS CASAMOS") : i18n("ESTÁS INVITADO"),
    layout.kicker,
    { font: "sans", letterSpacing: azalea ? 0.16 : 0 },
  );
  const heading = layout.stacked
    ? title.replace(/\s*&\s*/, "\n&\n")
    : layout.uppercase
      ? title.toLocaleUpperCase("es")
      : title;
  text("title", heading, layout.title, {
    font: wedding ? layout.titleFont || template.font : template.font,
    binding: wedding ? "couple_names" : "event_title",
    nameFormat: wedding
      ? layout.stacked
        ? "stacked"
        : layout.uppercase
          ? "uppercase"
          : "names"
      : undefined,
    eventBound: true,
    letterSpacing: azalea ? 0.08 : 0,
    bold: template.layout === "poster" || template.layout === "celebration",
  });
  const optionalPhotoY = Math.max(490, layout.title[1] + layout.title[3] + 40);
  const photo =
    layout.photo ||
    (content.photoKey && template.layout === "editorial"
      ? [
          65,
          optionalPhotoY,
          590,
          Math.max(100, Math.min(300, 830 - optionalPhotoY)),
        ]
      : null);
  if (photo)
    elements.unshift(
      element(
        "image",
        {
          id: "photo",
          photoKey: content.photoKey || "template-photo",
          photoFit: "cover",
          photoTreatment: layout.photoTreatment || "none",
          x: photo[0],
          y: photo[1],
          width: photo[2],
          height: photo[3],
        },
        i18n,
      ),
    );
  if (azalea) {
    text(
      "date",
      formatEventDate(content.startAt || "", content.timeZone, i18n),
      layout.body,
      { font: "sans", binding: "event_date", eventBound: true, letterSpacing: 0.08, lineHeight: 1.35 },
    );
  } else {
    const bodyBox: Box =
      photo && !layout.photo
        ? [65, photo[1] + photo[3] + 30, 590, Math.max(60, 930 - photo[1] - photo[3] - 30), 22, "left"]
        : layout.body;
    text("body", body, bodyBox, { font: "sans", lineHeight: 1.45 });
  }
  const base: FlyerCanvas = {
    art: templateArt(template),
    font: template.font,
    width: 720,
    height: 960,
    background: template.background,
    elements,
  };
  return editableOrnaments(
    adaptTemplateCanvas(stageTemplate(base, template, true)),
    template.accent,
    i18n,
  );
}
