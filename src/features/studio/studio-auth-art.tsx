import Icon from "@/components/icon";
import { useTranslator } from "@/lib/i18n/react";
import AnimatedContent from "./animated-content";
import StudioCollage from "./studio-collage";

export default function StudioAuthArt({ wedding }: { wedding: boolean }) {
  const i18n = useTranslator();

  return (
    <div className="studio-auth-art" aria-hidden="true">
      <StudioCollage wedding={wedding} />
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
