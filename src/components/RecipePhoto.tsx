import Image from "next/image";
import { photoMessages } from "@/lib/messages";
import styles from "./RecipePhoto.module.css";

/**
 * Det egne bildet av retten øverst på oppskriftssiden (Story 7.5). Bildet hentes fra `/bilde/<id>`,
 * som sjekker tilgang; derfor ingen bildeoptimalisering i Next (den henter uten innlogging).
 */
export default function RecipePhoto({ photoId, title }: { photoId: string; title: string }) {
  return (
    <div className={styles.root}>
      <Image
        src={`/bilde/${photoId}`}
        alt={photoMessages.alt(title)}
        fill
        unoptimized
        priority
        sizes="(min-width: 1040px) 1040px, 100vw"
        className={styles.image}
      />
    </div>
  );
}
