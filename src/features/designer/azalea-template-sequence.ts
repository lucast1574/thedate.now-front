import { type Translator, spanishTranslator } from "@/lib/i18n/translator";
import type { DesignSection } from "@/lib/events/types";
import type { InvitationTemplate } from "@/lib/events/template-catalog";
import { formatEventDate } from "@/lib/events/date";
import { coupleNames } from "@/lib/events/element-values";
import { element } from "./flyer/canvas-model";
import { templateCanvas } from "./template-canvas";
import type { TemplateSource } from "./template-extras";
import { createAzaleaContext } from "./azalea-template-helpers";
import { azaleaDetailSections } from "./azalea-template-details";

export function azaleaTemplateSequence(
  template: InvitationTemplate,
  source?: TemplateSource,
  i18n: Translator = spanishTranslator,
): DesignSection[] {
  const ctx = createAzaleaContext(template, i18n);
  const { ivory, sage, sageInk, txt, section } = ctx;
  const dateLabel = formatEventDate(
    source?.startAt || "",
    source?.timeZone,
    i18n,
  );
  const cover: DesignSection = {
    id: crypto.randomUUID(),
    heading: i18n("Portada"),
    body: "",
    icon: "none",
    canvas: templateCanvas(
      template,
      {
        title: source ? coupleNames(source, i18n) : undefined,
        body: source?.description,
        startAt: source?.startAt,
        timeZone: source?.timeZone,
      },
      i18n,
    ),
  };

  return [
    cover,
    section(i18n("Nuestra historia"), 820, [
      txt("story-kicker", i18n("Nuestra historia"), 120, 68, 54, {
        font: "script",
        color: sageInk,
        lineHeight: 1.15,
      }),
      txt("intro", i18n("UN AMOR QUE FLORECE PARA SIEMPRE"), 210, 110, 44, {
        font: "serif",
        letterSpacing: 0.06,
        lineHeight: 1.15,
      }),
      txt(
        "story",
        i18n(
          "Cada paso que dimos nos trajo hasta este día. Hoy queremos celebrar el comienzo de nuestra vida juntos rodeados de las personas que más queremos.",
        ),
        360,
        320,
        27,
        { x: 96, width: 528, lineHeight: 1.55 },
      ),
    ]),
    section(i18n("Nuestros momentos"), 980, [
      element(
        "image",
        {
          id: "moments-photo",
          photoKey: "template-photo",
          photoFit: "cover",
          photoTreatment: "arch",
          x: 110,
          y: 110,
          width: 500,
          height: 660,
        },
        i18n,
      ),
      txt(
        "moments-caption",
        i18n("El inicio de nuestro para siempre"),
        810,
        86,
        52,
        { font: "script", lineHeight: 1.15 },
      ),
    ]),
    section(
      i18n("Nos casamos"),
      980,
      [
        txt("wed-kicker", i18n("NOS CASAMOS"), 115, 46, 22, {
          letterSpacing: 0.18,
          color: sage,
        }),
        txt(
          "greeting",
          i18n("Te invitamos, {{nombre_invitado}}, a celebrar nuestra boda"),
          195,
          220,
          54,
          {
            x: 76,
            width: 568,
            font: "script",
            color: ivory,
            binding: "guest_name",
            lineHeight: 1.25,
          },
        ),
        txt(
          "parents-heading",
          i18n("CON LA BENDICIÓN DE NUESTROS PADRES"),
          465,
          52,
          22,
          { letterSpacing: 0.14, color: sage },
        ),
        txt(
          "parents-names",
          i18n("Padres de la novia\n& Padres del novio"),
          545,
          150,
          34,
          { font: "serif", color: ivory, lineHeight: 1.4 },
        ),
        txt(
          "wed-note",
          i18n("Será un honor compartir contigo la alegría de decir que sí."),
          725,
          130,
          25,
          { x: 96, width: 528, color: sage, lineHeight: 1.5 },
        ),
      ],
      true,
    ),
    section(i18n("Fecha y hora"), 1240, [
      txt("date-kicker", i18n("CUENTA REGRESIVA"), 85, 42, 20, {
        letterSpacing: 0.18,
        color: sageInk,
      }),
      txt("save-date", i18n("RESERVA LA FECHA"), 145, 84, 48, {
        font: "serif",
        letterSpacing: 0.06,
        lineHeight: 1.15,
      }),
      txt("date", dateLabel, 245, 86, 30, {
        binding: "event_date",
        eventBound: true,
      }),
      txt("countdown", i18n("¡Hoy es el gran día!"), 355, 150, 52, {
        x: 72,
        width: 576,
        font: "serif",
        binding: "countdown",
        eventBound: true,
      }),
      txt("calendar", i18n("Añadir al calendario"), 530, 74, 26, {
        x: 96,
        width: 528,
        binding: "calendar_link",
        eventBound: true,
      }),
      element(
        "image",
        {
          id: "date-photo",
          photoKey: "template-photo",
          photoFit: "cover",
          photoTreatment: "soft",
          x: 96,
          y: 650,
          width: 528,
          height: 470,
        },
        i18n,
      ),
    ]),
    ...azaleaDetailSections(template, ctx, source, i18n),
  ];
}
