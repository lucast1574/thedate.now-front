"use client";

import { useEffect, useState } from "react";
import { useTranslator } from "@/lib/i18n/react";
import { countdownParts, padCountdown } from "@/lib/events/countdown";
import type { FlyerElement } from "@/lib/events/flyer";
import type { PublicEvent } from "@/lib/events/types";

export default function FlyerCountdown({
  item,
  event,
}: {
  item: FlyerElement;
  event?: Partial<PublicEvent>;
}) {
  const i18n = useTranslator();
  const startAt = event?.startAt;
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!startAt) return;
    const target = Date.parse(startAt);
    if (!Number.isFinite(target) || target <= Date.now()) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= target) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [startAt]);

  const state = countdownParts(startAt, now);
  if (state.finished) {
    return (
      <span className="flyer-countdown flyer-countdown-done">
        {item.text?.trim() || i18n("¡Hoy es el gran día!")}
      </span>
    );
  }
  const units = [
    [String(state.days), i18n("Días")],
    [padCountdown(state.hours), i18n("Horas")],
    [padCountdown(state.minutes), i18n("Min")],
    [padCountdown(state.seconds), i18n("Seg")],
  ];
  return (
    <span className="flyer-countdown" data-align={item.align}>
      {units.map(([value, label]) => (
        <span className="flyer-countdown-unit" key={label}>
          <strong suppressHydrationWarning>{value}</strong>
          <small>{label}</small>
        </span>
      ))}
    </span>
  );
}
