import Image from "next/image";
import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";
import AnimatedContent from "./animated-content";

export default function StudioAuthArt({ wedding }: { wedding: boolean }) {
  const i18n = useTranslator();

  return (
    <div className="studio-auth-art" aria-hidden="true">
      <div className="studio-auth-photo">
        <Image
          src={
            wedding
              ? "/studio/wedding-mural.webp"
              : "/studio/family-celebration.webp"
          }
          fill
          alt=""
          unoptimized
        />
      </div>
      <AnimatedContent className="studio-auth-stationery">
        <Icon name={wedding ? "flower" : "mail"} />
        <span>
          {wedding
            ? i18n("Historias de boda")
            : i18n("Una fecha para celebrar")}
        </span>
      </AnimatedContent>
    </div>
  );
}
