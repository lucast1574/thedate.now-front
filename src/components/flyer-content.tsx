import { useTranslator } from "@/lib/i18n/react";
import { giftListEnabled } from "@/lib/events/event-options";
import InvitationPhoto from "./invitation-photo";
import InvitationMap from "./invitation-map";
import { elementValue } from "@/lib/events/element-values";
import type { PublicEvent } from "@/lib/events/types";
import FlyerCalendarLink from "./flyer-calendar-link";
import FlyerCountdown from "./flyer-countdown";
import FlyerGiftLink from "./flyer-gift-link";
import FlyerDressCode from "./flyer-dress-code";
import FlyerRestrictions from "./flyer-restrictions";
import FlyerLocation from "./flyer-location";
import type { FlyerElement } from "@/lib/events/flyer";
import Icon from "./icon";
import { personalizedText } from "@/lib/events/guest-name";

export function FlyerContent({
  item,
  photoURL,
  guestName,
  giftURL,
  responseURL,
  event,
}: {
  event?: Partial<PublicEvent>;
  giftURL?: string;
  responseURL?: string;
  guestName?: string;
  item: FlyerElement;
  photoURL: (key: string) => string;
}) {
  const i18n = useTranslator();

  item = elementValue(item, event, i18n);
  if (item.binding === "map") return <InvitationMap item={item} />;
  if (item.type === "image")
    return <InvitationPhoto item={item} photoURL={photoURL} />;
  const responseHref =
    responseURL || giftURL?.replace(/\/regalos$/, "/respuesta");
  if (item.binding === "rsvp_link")
    return responseHref ? (
      <a className="flyer-rsvp-link" href={responseHref}>
        <Icon name="mail" />
        {item.text || i18n("Confirmar asistencia")}
        <Icon name="arrow" />
      </a>
    ) : (
      <span className="flyer-rsvp-link">
        {item.text || i18n("Confirma tu asistencia en WhatsApp")}
      </span>
    );
  if (item.binding === "countdown")
    return <FlyerCountdown item={item} event={event} />;
  if (item.binding === "calendar_link")
    return <FlyerCalendarLink item={item} event={event} />;
  if (item.binding === "gift_link")
    return giftListEnabled(event) ? (
      <FlyerGiftLink item={item} giftURL={giftURL} />
    ) : null;
  if (item.binding === "dress_code")
    return <FlyerDressCode item={item} photoURL={photoURL} />;
  if (item.binding === "restrictions") return <FlyerRestrictions item={item} />;
  if (item.binding === "location") return <FlyerLocation item={item} />;
  return (
    <span
      style={
        item.type === "icon"
          ? {
              display: "flex",
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
            }
          : undefined
      }
    >
      {item.type === "icon" ? (
        <Icon
          name={item.icon || "none"}
          style={{ width: "100%", height: "100%" }}
        />
      ) : (
        personalizedText(item, guestName)
      )}
    </span>
  );
}
