import { type Translator, spanishTranslator } from "@/lib/i18n/translator";
import { editableOrnaments } from "./editable-ornaments";
import { templateCanvas } from "./template-canvas";
import type { DesignSection } from "@/lib/events/types";
import type { InvitationTemplate } from "@/lib/events/template-catalog";
import { templateIdentity } from "./template-identity";
export function templatePhotoVariant(
  pages: DesignSection[],
  photos: boolean,
  ink = "#555555",
  template?: InvitationTemplate,
  i18n: Translator = spanishTranslator,
) {
  if (photos) return pages;
  const p = template ? templateIdentity(template, i18n) : undefined;
  return pages
    .filter(
      (s) => !s.heading.includes("momentos") && !s.heading.includes("imágenes"),
    )
    .map((section) => {
      const canvas = section.canvas;
      if (
        !canvas ||
        !canvas.elements.some(
          (e) => e.type === "image" && e.photoKey === "template-photo",
        )
      )
        return section;
      if (section.heading === "Portada" && template) {
        const layouts = {
          gallery: "editorial",
          split: "botanical",
          ribbon: "frame",
          typographic: "poster",
          polaroid: "floral",
          landscape: "minimal",
          cinematic: "nocturne",
          mosaic: "editorial",
          seal: "arch",
          waves: "minimal",
          confetti: "celebration",
          grid: "ticket",
          azalea: "botanical",
        } as const;
        const layout = layouts[template.layout as keyof typeof layouts];
        if (layout) {
          const title = canvas.elements.find((e) => e.id === "title")?.text;
          const body = canvas.elements.find(
            (e) => e.id === "body" || e.id === "date",
          )?.text;
          return {
            ...section,
            canvas: templateCanvas(
              { ...template, id: `${template.id}-paper`, layout },
              { title, body },
              i18n,
            ),
          };
        }
      }
      const cover = section.heading === "Portada",
        inset = p?.inset || 100,
        left = p?.align === "left",
        story = p?.story || "portrait";
      const title =
        story === "split" || story === "statement"
          ? [inset, 300, 720 - 2 * inset, 420]
          : story === "letter"
            ? [inset, 410, 720 - 2 * inset, 330]
            : story === "panorama"
              ? [inset, 290, 720 - 2 * inset, 360]
              : [inset, 330, 720 - 2 * inset, 360];
      const elements = canvas.elements
        .filter((e) => !(e.type === "image" && e.photoKey === "template-photo"))
        .map((e) => {
          const color = e.color.toLowerCase() === "#ffffff" ? ink : e.color;
          if (cover && e.id === "title")
            return {
              ...e,
              x: title[0],
              y: title[1],
              width: title[2],
              height: title[3],
              align: p?.align || e.align,
              color,
            };
          if (cover && e.id === "kicker")
            return {
              ...e,
              x: inset,
              y: story === "letter" ? 220 : 155,
              width: 720 - 2 * inset,
              height: 65,
              align: p?.align || e.align,
              color,
            };
          if (cover && e.id === "body")
            return {
              ...e,
              x: inset,
              y: story === "letter" ? 860 : 850,
              width: left ? 440 : 720 - 2 * inset,
              height: 180,
              align: p?.align || e.align,
              color,
            };
          if (!cover && e.id.endsWith("intro"))
            return {
              ...e,
              x: inset,
              y: 360,
              width: 720 - 2 * inset,
              height: 360,
              align: p?.align || e.align,
              color,
            };
          if (!cover && e.id.endsWith("story"))
            return {
              ...e,
              x: inset,
              y: 900,
              width: 720 - 2 * inset,
              height: 250,
              align: p?.align || e.align,
              color,
            };
          return { ...e, color };
        });
      return {
        ...section,
        canvas: canvas.artEditable
          ? editableOrnaments(
              {
                ...canvas,
                artEditable: false,
                elements: elements.filter((e) => !e.id.startsWith("ornament-")),
              },
              undefined,
              i18n,
            )
          : { ...canvas, elements },
      };
    });
}
