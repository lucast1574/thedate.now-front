import Image from "next/image";
import styles from "./wedding-collage.module.css";

const photos = [
  { file: "wedding", tile: styles.garden },
  { file: "wedding-walk", tile: styles.walk },
  { file: "wedding-flowers", tile: styles.flowers },
  { file: "wedding-ceremony", tile: styles.ceremony },
  { file: "wedding-rings", tile: styles.rings },
];

export default function WeddingCollage() {
  return (
    <div className={styles.collage}>
      {photos.map(({ file, tile }) => (
        <div className={`${styles.tile} ${tile}`} key={file}>
          <Image src={`/studio/${file}.webp`} alt="" fill unoptimized />
        </div>
      ))}
    </div>
  );
}
