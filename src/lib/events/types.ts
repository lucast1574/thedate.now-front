import type { ImageBackground } from "./background";
import type { Admission } from "./admission";
import type { Opening, Celebration } from "./celebration";
import type { InvitationMusic } from "./music";
import type { Gender, Person } from "./seating";
import type { DesignMode, FlyerCanvas, FlyerElement } from "./flyer";
export type Kind = "wedding" | "general";
export type DesignSection = {
  when?: "gifts" | "restrictions";
  guestText?: FlyerElement;
  canvas?: FlyerCanvas;
  id: string;
  icon: string;
  heading: string;
  body: string;
  photoKey?: string;
};
export type DesignEvent = {
  designVersion?: number;
  backgroundImage?: ImageBackground | null;
  opening?: Opening | null;
  celebration?: Celebration | null;
  wishlistEnabled?: boolean;
  music?: InvitationMusic | null;
  audioKeys?: string[];
  publishedAt?: string | null;
  templateId?: string;
  designMode?: DesignMode;
  id: string;
  kind: Kind;
  title: string;
  description: string;
  template: string;
  accentColor: string;
  sections?: DesignSection[];
  photoKeys: string[];
  isDemo?: boolean;
};
export type Event = DesignEvent & {
  admission?: Admission;
  guestPaymentCount?: number;
  addressChangedAfterPayment?: boolean;
  invitationsEnabled?: boolean;
  invitationMessage?: string;
  creation?: {
    dressExcludedColors?: FlyerElement["dressExcludedColors"];
    restrictionText?: string;
    restrictionIcon?: string;
  };
  ownerId?: string;
  slug: string;
  startAt: string;
  timeZone: string;
  organizer: string;
  location: string;
  isVirtual: boolean;
  mapUrl: string;
  virtualUrl: string;
  capacity: number;
  capacityUnlimited?: boolean;
  maybeHoldHours: number;
  maybeEnabled?: boolean;
  paymentStatus: string;
  paymentSource?: string;
  publishedAt: string | null;
  dateChange?: {
    revision: number;
    startAt: string;
    timeZone: string;
    dateChanged?: boolean;
    locationChanged?: boolean;
  };
  dateNoticePendingAt?: string;
  updatedAt?: string;
  createdAt?: string;
  coupleUserIds?: string[];
};
export type PublicEvent = Pick<
  Event,
  | "id"
  | "kind"
  | "slug"
  | "title"
  | "description"
  | "startAt"
  | "timeZone"
  | "organizer"
  | "location"
  | "isVirtual"
  | "mapUrl"
  | "virtualUrl"
  | "accentColor"
  | "template"
  | "templateId"
  | "designMode"
  | "sections"
  | "photoKeys"
  | "music"
  | "backgroundImage"
  | "opening"
  | "celebration"
  | "wishlistEnabled"
  | "maybeEnabled"
>;
export type Guest = {
  queuePosition?: number;
  createdAt?: string;
  sendState?: string;
  invitationHeld?: boolean;
  gift?: { id: string; title: string; delivered: boolean };
  lastName?: string;
  family?: string;
  gender?: Gender;
  companions?: Person[];
  attendingSeats?: number;
  partyRegistered?: boolean;
  id: string;
  name: string;
  phone: string;
  seats: number;
  response: string;
  maybeReason?: string;
  maybeExpiresAt?: string;
  invitationUrl: string;
  sentAt?: string;
};
export type User = {
  sharedAccessOnly?: boolean;
  googlePhotoUrl?: string;
  avatarVersion?: number;
  portals?: Kind[];
  creatorPortals?: Kind[];
  id: string;
  name: string;
  email: string;
  role: "admin" | "planner" | "organizer" | "user";
};
export type AccountFields = { name: string; email: string; password: string };
export type GuestFields = Pick<
  Guest,
  "name" | "phone" | "seats" | "lastName" | "family" | "gender" | "companions"
>;
export type AuthMode = "login" | "register";
