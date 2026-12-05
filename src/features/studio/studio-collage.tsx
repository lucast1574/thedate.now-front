import Image from "next/image";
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
  const photos = wedding ? weddingPhotos : celebrationPhotos;
  return (
    <div className={styles.collage} data-wedding={wedding || undefined}>
      {Object.entries(photos).map(([area, { file, position }]) => (
        <div className={`${styles.tile} ${styles[area]}`} key={file}>
          <Image
            src={`/studio/${file}.webp`}
            style={{ objectPosition: position }}
            alt=""
            fill
            unoptimized
          />
        </div>
      ))}
    </div>
  );
}
