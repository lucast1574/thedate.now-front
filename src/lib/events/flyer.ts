import type { ImageBackground } from "./background";
export type DesignMode = "sections" | "flyer";
export type FlyerElement = {
  typeface?: "display" | "rounded" | "humanist";
  italic?: boolean;
  lineHeight?: number;
  letterSpacing?: number;
  photoPositionX?: number;
  photoPositionY?: number;
  opacity?: number;
  locked?: boolean;
  groupId?: string;
  eventBound?: boolean;
  nameFormat?: "names" | "initials" | "stacked" | "uppercase";
  actionHint?: boolean;
  hintText?: string;
  hintIcon?: string;
  hintStyle?: "text" | "icon" | "icon-text";
  mapLatitude?: number;
  mapLongitude?: number;
  mapZoom?: number;
  mapStyle?: "natural" | "warm" | "ink";
  mapRadius?: number;
  mapSoftness?: number;
  dressPaletteStyle?:
    | "fabric"
    | "petal"
    | "bar"
    | "jewel"
    | "wave"
    | "ticket"
    | "circle"
    | "square"
    | "arch"
    | "diamond"
    | "hexagon"
    | "leaf"
    | "splash";
  dressExcludedColors?: { name: string; color: string }[];
  restrictionStyle?: "icon" | "text" | "icon-text";
  restrictionIcon?: string;
  dressStyle?:
    | "text"
    | "icon"
    | "image"
    | "icon-text"
    | "image-text"
    | "icon-image"
    | "all";
  dressIcon?: string;
  dressPhotoKey?: string;
  binding?:
    | "guest_name"
    | "couple_names"
    | "event_title"
    | "event_date"
    | "countdown"
    | "map"
    | "location"
    | "dress_code"
    | "adults_notice"
    | "gift_link"
    | "calendar_link"
    | "rsvp_link"
    | "restrictions";
  locationStyle?:
    | "icon"
    | "label"
    | "address"
    | "icon-label"
    | "icon-address"
    | "label-address"
    | "all";
  address?: string;
  link?: string;
  id: string;
  type: "text" | "image" | "icon";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  text?: string;
  photoKey?: string;
  photoTreatment?: "none" | "soft" | "fade" | "arch" | "cinema";
  photoFit?: "cover" | "contain";
  icon?: string;
  color: string;
  font: "serif" | "sans" | "mono" | "script";
  fontSize: number;
  bold: boolean;
  align: "left" | "center" | "right";
};
export type FlyerCanvas = {
  artEditable?: boolean;
  font?: FlyerElement["font"];
  art?: "botanical" | "romance" | "gala" | "editorial" | "fiesta" | "coastal";
  backgroundImage?: ImageBackground;
  backgroundOverride?: boolean;
  width: number;
  height: number;
  background: string;
  elements: FlyerElement[];
};
export const flyerFonts = {
  serif: "'Invitation Serif', Georgia, 'Times New Roman', serif",
  sans: "'Invitation Sans', Arial, Helvetica, sans-serif",
  mono: "'Courier New', monospace",
  script: "'Invitation Script', 'Brush Script MT', 'Segoe Script', cursive",
};
