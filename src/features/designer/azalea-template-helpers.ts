import { type Translator, spanishTranslator } from "@/lib/i18n/translator";
import type { DesignSection } from "@/lib/events/types";
import type { InvitationTemplate } from "@/lib/events/template-catalog";
import type { FlyerElement } from "@/lib/events/flyer";
import { element } from "./flyer/canvas-model";
import { adaptTemplateCanvas } from "./adapt-template-content";
import { editableOrnaments } from "./editable-ornaments";

export type AzaleaContext = ReturnType<typeof createAzaleaContext>;

export function createAzaleaContext(
  template: InvitationTemplate,
  i18n: Translator = spanishTranslator,
) {
  const customPalette =
    template.background !== "#f2e9db" || template.accent !== "#385542";
  const paper = template.background;
  const ink = template.accent;
  const forest = customPalette ? paper : "#385542";
  const ivory = customPalette ? ink : "#f2e9db";
  const sage = customPalette ? ink : "#b6cfae";
  const sageInk = customPalette ? ink : "#5a7863";

  const txt = (
    id: string,
    text: string,
    y: number,
    height: number,
    fontSize: number,
    patch: Partial<FlyerElement> = {},
  ) =>
    element(
      "text",
      {
        id,
        text,
        x: 84,
        y,
        width: 552,
        height,
        font: "sans",
        color: ink,
        fontSize,
        align: "center",
        lineHeight: 1.45,
        ...patch,
      },
      i18n,
    );

  const section = (
    heading: string,
    height: number,
    elements: FlyerElement[],
    dark = false,
    when?: DesignSection["when"],
  ): DesignSection => {
    const id = crypto.randomUUID();
    return {
      id,
      heading,
      body: "",
      icon: "none",
      ...(when ? { when } : {}),
      canvas: editableOrnaments(
        adaptTemplateCanvas({
          art: "botanical",
          font: "serif",
          width: 720,
          height,
          background: dark ? forest : paper,
          elements: elements.map((item) => ({
            ...item,
            id: `${id.slice(0, 8)}-${item.id}`,
          })),
        }),
        dark ? sage : ink,
        i18n,
      ),
    };
  };

  return { paper, ink, forest, ivory, sage, sageInk, txt, section };
}
