"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { recipeToolbarMessages } from "@/lib/messages";
import styles from "./ToolbarMore.module.css";

/**
 * «Mer» i verktøylinjen på oppskriftssiden (Story 7.4): handlinger som brukes sjeldnere (lag egen
 * variant, skriv ut), så linjen holder seg på én rad på mobil. Bygget på `<details>`, så den
 * virker med tastatur og skjermleser uten ekstra roller; lukkes også ved klikk utenfor og med Esc.
 */
export default function ToolbarMore({ children }: { children: ReactNode }) {
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOutside(event: PointerEvent) {
      const element = details.current;
      if (element?.open && !element.contains(event.target as Node)) element.open = false;
    }
    function closeOnEscape(event: KeyboardEvent) {
      const element = details.current;
      if (event.key !== "Escape" || !element?.open) return;
      element.open = false;
      element.querySelector("summary")?.focus();
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={details} className={styles.root}>
      <summary className={styles.summary}>{recipeToolbarMessages.more}</summary>
      <div className={styles.menu}>{children}</div>
    </details>
  );
}
