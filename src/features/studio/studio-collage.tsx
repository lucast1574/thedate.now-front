import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./studio-collage.module.css";

const weddingPhotos = {
  main: { file: "wedding-dance", position: "center 22%" },
  upper: { file: "wedding", position: "center 56%" },
  lower: { file: "wedding-ceremony", position: "center 61%" },
  wide: { file: "wedding-walk", position: "center 73%" },
};

const celebrationPhotos = {
  main: { file: "family-celebration", position: "center 39%" },
  upper: { file: "celebration-balloons", position: "center 20%" },
  lower: { file: "celebration-cake", position: "center 50%" },
  wide: { file: "celebration-bunting", position: "center 48%" },
};

export default function StudioCollage({ wedding }: { wedding: boolean }) {
  const collage = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);
  const photos = wedding ? weddingPhotos : celebrationPhotos;

  useEffect(() => {
    const element = collage.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.15) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={collage}
      className={styles.collage}
      data-wedding={wedding || undefined}
      data-revealed={revealed || undefined}
    >
      {Object.entries(photos).map(([area, { file, position }]) => (
        <div className={`${styles.tile} ${styles[area]}`} key={file}>
          <Image
            src={`/studio/${file}.webp`}
            style={{ objectPosition: position, transformOrigin: position }}
            alt=""
            fill
            unoptimized
          />
        </div>
      ))}
    </div>
  );
}
