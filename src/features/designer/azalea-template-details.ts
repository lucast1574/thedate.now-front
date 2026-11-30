import { type Translator, spanishTranslator } from "@/lib/i18n/translator";
import type { DesignSection } from "@/lib/events/types";
import type { InvitationTemplate } from "@/lib/events/template-catalog";
import { defaultCelebration } from "@/lib/events/celebration";
import { mapCoordinates } from "@/lib/events/map-element";
import { templateDress } from "./template-dress";
import type { TemplateSource } from "./template-extras";
import type { AzaleaContext } from "./azalea-template-helpers";

export function azaleaDetailSections(
  template: InvitationTemplate,
  ctx: AzaleaContext,
  source?: TemplateSource,
  i18n: Translator = spanishTranslator,
): DesignSection[] {
  const { ivory, sage, sageInk, txt, section } = ctx;
  const celebration = source?.celebration || defaultCelebration(true, i18n);
  const coords = mapCoordinates(source?.mapUrl);
  const restrictionText = (
    source?.celebration?.restrictionText ??
    source?.creation?.restrictionText ??
    ""
  ).trim();
  const restrictionIcon =
    source?.celebration?.restrictionIcon ?? source?.creation?.restrictionIcon;

  const kicker = (id: string, label: string, y: number, color = sageInk) =>
    txt(id, label, y, 42, 20, { letterSpacing: 0.18, color });
  const heading = (id: string, label: string, y: number, color?: string) =>
    txt(id, label, y, 84, 48, {
      font: "serif",
      letterSpacing: 0.06,
      lineHeight: 1.15,
      ...(color ? { color } : {}),
    });

  return [
    section(i18n("Ubicación"), source?.isVirtual ? 620 : 1080, [
      kicker("place-kicker", i18n("CEREMONIA Y RECEPCIÓN"), 85),
      heading("place-title", i18n("UBICACIÓN"), 145),
      txt(
        "location",
        source?.isVirtual ? i18n("Entrar al evento") : i18n("Cómo llegar"),
        255,
        220,
        30,
        {
          binding: "location",
          eventBound: true,
          actionHint: true,
          locationStyle: "all",
          address: source?.isVirtual
            ? i18n("Celebremos en línea")
            : source?.location || i18n("Lugar de la celebración"),
          link: source?.isVirtual
            ? source.virtualUrl || ""
            : source?.mapUrl || "",
        },
      ),
      ...(!source?.isVirtual
        ? [
            txt("map", "", 520, 440, 24, {
              x: 72,
              width: 576,
              binding: "map",
              eventBound: true,
              actionHint: true,
              mapStyle: "warm",
              mapRadius: 24,
              mapSoftness: 8,
              mapLatitude:
                source?.celebration?.mapLatitude ?? coords.mapLatitude,
              mapLongitude:
                source?.celebration?.mapLongitude ?? coords.mapLongitude,
              mapZoom: 15,
              link: source?.mapUrl || "",
            }),
          ]
        : []),
    ]),
    section(i18n("Dress code"), 1020, [
      kicker("dress-kicker", i18n("CÓDIGO DE VESTIMENTA"), 90),
      heading("dress-title", i18n("DRESS CODE"), 150),
      {
        ...templateDress(
          template,
          source,
          `${celebration.dressCode}\n${celebration.dressNote}`,
          i18n,
        ),
        x: 72,
        y: 265,
        width: 576,
        height: 590,
        fontSize: 38,
      },
    ]),
    ...(celebration.giftsEnabled !== false
      ? [
          section(
            i18n("Lista de regalos"),
            660,
            [
              kicker("gifts-kicker", i18n("UN DETALLE CON CARIÑO"), 95),
              heading("gifts-title", i18n("MESA DE REGALOS"), 155),
              txt(
                "gifts-note",
                i18n(
                  "Tu presencia es nuestro mejor regalo. Si deseas tener un detalle con nosotros, aquí encontrarás algunas ideas.",
                ),
                265,
                150,
                27,
                { x: 96, width: 528, lineHeight: 1.5 },
              ),
              txt("gifts-link", i18n("Ver lista de regalos"), 455, 84, 28, {
                x: 110,
                width: 500,
                binding: "gift_link",
                link: "/regalos",
                actionHint: true,
                hintText: i18n("Ver regalos"),
              }),
            ],
            false,
            "gifts",
          ),
        ]
      : []),
    section(
      i18n("Solo adultos"),
      660,
      [
        kicker("adults-kicker", i18n("UNA VELADA ESPECIAL"), 95, sage),
        heading("adults-title", i18n("SOLO ADULTOS"), 155, ivory),
        txt(
          "adults-rule",
          restrictionText ||
            i18n(
              "Amamos a los pequeños, pero hemos preparado esta celebración solo para adultos. Gracias por tu comprensión.",
            ),
          270,
          270,
          28,
          {
            x: 96,
            width: 528,
            color: ivory,
            binding: "restrictions",
            eventBound: !!restrictionText,
            restrictionStyle: "icon-text",
            restrictionIcon: restrictionIcon || "lucide:sparkles",
            lineHeight: 1.5,
          },
        ),
      ],
      true,
    ),
    section(i18n("Confirmación de asistencia"), 700, [
      txt("rsvp-script", i18n("Te esperamos"), 105, 70, 54, {
        font: "script",
        color: sageInk,
        lineHeight: 1.15,
      }),
      heading("rsvp-title", i18n("CONFIRMA TU ASISTENCIA"), 195),
      txt(
        "rsvp-note",
        i18n(
          "Acompáñanos a celebrar este capítulo tan especial. Confirma tu lugar desde aquí.",
        ),
        315,
        130,
        27,
        { x: 96, width: 528, lineHeight: 1.5 },
      ),
      txt("rsvp-link", i18n("Confirmar asistencia"), 480, 88, 30, {
        x: 110,
        width: 500,
        binding: "rsvp_link",
        eventBound: true,
      }),
    ]),
  ];
}
