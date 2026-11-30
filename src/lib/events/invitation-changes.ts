import type { Event } from "./types";

export function invitationChanges(previous: Event, next: Event) {
  return {
    date:
      Math.floor(Date.parse(previous.startAt) / 60_000) !==
        Math.floor(Date.parse(next.startAt) / 60_000) ||
      (previous.timeZone || "UTC") !== (next.timeZone || "UTC"),
    location:
      Boolean(previous.isVirtual) !== Boolean(next.isVirtual) ||
      (next.isVirtual
        ? (previous.virtualUrl ?? "").trim() !== (next.virtualUrl ?? "").trim()
        : (previous.location ?? "").trim() !== (next.location ?? "").trim() ||
          (previous.mapUrl ?? "").trim() !== (next.mapUrl ?? "").trim()),
  };
}
