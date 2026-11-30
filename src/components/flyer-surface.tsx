import { useTranslator } from "@/lib/i18n/react";
import { giftListEnabled } from "@/lib/events/event-options";
import { flyerElementStyle } from "@/lib/events/flyer-element-style";
import { fitDressCanvas } from "@/lib/events/dress-layout";
import InvitationArtwork from "./invitation-artwork";
import { fitInvitationText } from "@/lib/events/fit-invitation-text";
import FlyerBackground from "./flyer-background";
import { elementValue } from "@/lib/events/element-values";
import type { PublicEvent } from "@/lib/events/types";
import type { BackgroundSlice } from "@/lib/events/background";
import type { CSSProperties, ReactNode } from "react";
import type { FlyerCanvas } from "@/lib/events/flyer";
import { personalizedText } from "@/lib/events/guest-name";
import { FlyerContent } from "./flyer-content";

export { FlyerContent };

export default function FlyerSurface({
  canvas: authoredCanvas,
  photoURL,
  children,
  guestName,
  giftURL,
  responseURL,
  event,
  backgroundSlice,
  label: sourceLabel,
}: {
  event?: Partial<PublicEvent>;
  canvas: FlyerCanvas;
  guestName?: string;
  giftURL?: string;
  responseURL?: string;
  backgroundSlice?: BackgroundSlice;
  photoURL: (key: string) => string;
  children?: ReactNode;
  label?: string;
}) {
  const i18n = useTranslator();
  const label = sourceLabel ?? i18n("Sección de la invitación");

  const canvas = children
    ? authoredCanvas
    : fitDressCanvas({
        ...authoredCanvas,
        elements: authoredCanvas.elements
          .filter((e) => e.binding !== "gift_link" || giftListEnabled(event))
          .map((e) => elementValue(e, event, i18n)),
      });
  return (
    <div
      data-art={canvas.art}
      className="flyer-surface"
      role="group"
      aria-label={label}
      style={
        {
          aspectRatio: `${canvas.width} / ${canvas.height}`,
          background: canvas.background,
          "--photo-placeholder-paper": canvas.background,
          "--photo-placeholder-ink":
            event?.accentColor ||
            canvas.elements.find((e) => e.type !== "image")?.color ||
            "#766044",
        } as CSSProperties
      }
    >
      <InvitationArtwork
        style={canvas.artEditable ? undefined : canvas.art}
        canvas={canvas}
        interior={
          !canvas.elements.some(
            (e) => e.binding === "couple_names" || e.binding === "event_title",
          )
        }
        color={
          event?.accentColor ||
          canvas.elements.find((e) => e.type !== "image")?.color ||
          "#555555"
        }
      />
      {(backgroundSlice ||
        (!canvas.backgroundOverride && canvas.backgroundImage)) && (
        <FlyerBackground
          slice={
            backgroundSlice || {
              image: canvas.backgroundImage!,
              offset: 0,
              total: 1,
              height: 1,
            }
          }
          photoURL={photoURL}
        />
      )}
      {children ??
        canvas.elements.map((item) => (
          <div
            key={item.id}
            className="flyer-element"
            data-element={item.binding || item.type}
            data-title={item.fontSize >= 48 || undefined}
            style={flyerElementStyle(
              {
                ...item,
                fontSize: fitInvitationText(
                  item,
                  personalizedText(item, guestName),
                ),
              },
              canvas,
            )}
          >
            <FlyerContent
              item={item}
              photoURL={photoURL}
              guestName={guestName}
              giftURL={giftURL}
              responseURL={responseURL}
              event={event}
            />
          </div>
        ))}
    </div>
  );
}
