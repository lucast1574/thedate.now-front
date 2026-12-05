import Image from "next/image";
import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";
import AnimatedContent from "./animated-content";

export default function StudioAuthArt({ wedding }: { wedding: boolean }) {
  const i18n = useTranslator();

  return (
    <div className="studio-auth-art" aria-hidden="true">
      <Image
        src={
          wedding ? "/studio/wedding.webp" : "/studio/family-celebration.webp"
        }
        fill
        alt=""
        unoptimized
      />
      <AnimatedContent className="studio-auth-stationery">
        <Icon name={wedding ? "flower" : "mail"} />
        <span>
          {wedding
            ? i18n("Valentina y Mateo")
            : i18n("Una fecha para celebrar")}
        </span>
      </AnimatedContent>
    </div>
  );
}
