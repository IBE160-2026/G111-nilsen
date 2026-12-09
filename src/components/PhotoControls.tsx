"use client";

import { useId, useRef, useState } from "react";
import type { ActionResult } from "@/app/_shared/action-result";
import { messageFor, photoMessages } from "@/lib/messages";
import styles from "./PhotoControls.module.css";

/** Samme grenser som på serveren (Story 7.5), så feil vises med en gang uten opplasting. */
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

type Busy = "uploading" | "removing" | null;

/**
 * Knappene for eget bilde på oppskriftssiden (Story 7.5): «Legg til bilde» (eller «Bytt bilde»)
 * åpner filvelgeren, og bildet lastes opp med en gang. Feil type eller for stor fil sjekkes også
 * her, så man slipper å vente. iPhone gjør HEIC om til JPG selv når siden bare godtar JPG, PNG og
 * WebP. Mens noe pågår, er knappene aria-disabled og en statuslinje sier hva som skjer.
 */
export default function PhotoControls({
  hasPhoto,
  onUpload,
  onRemove,
}: {
  hasPhoto: boolean;
  onUpload: (formData: FormData) => Promise<ActionResult>;
  onRemove: () => Promise<ActionResult>;
}) {
  const inputId = useId();
  const hintId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<Busy>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function run(kind: Exclude<Busy, null>, action: () => Promise<ActionResult>, done: string) {
    setBusy(kind);
    setError("");
    setStatus(kind === "uploading" ? photoMessages.uploading : photoMessages.removing);
    try {
      const result = await action();
      if (result.ok) setStatus(done);
      else {
        setStatus("");
        setError(result.message);
      }
    } catch {
      const message = messageFor(undefined);
      setStatus("");
      setError(`${message.title} ${message.body}`);
    } finally {
      setBusy(null);
    }
  }

  function choose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Tøm feltet, så samme fil kan velges igjen etter en feil.
    event.target.value = "";
    if (!file || busy) return;
    if (file.size > MAX_BYTES) return setError(photoMessages.errors.photo_too_large);
    if (file.type !== "" && !TYPES.includes(file.type)) {
      return setError(photoMessages.errors.photo_type);
    }
    const formData = new FormData();
    formData.append("photo", file);
    void run("uploading", () => onUpload(formData), photoMessages.added);
  }

  return (
    <div className={styles.root}>
      <div className={styles.buttons}>
        <input
          ref={input}
          id={inputId}
          type="file"
          name="photo"
          accept={TYPES.join(",")}
          className={styles.input}
          aria-describedby={hintId}
          disabled={busy !== null}
          onChange={choose}
        />
        <label htmlFor={inputId} className={styles.button} aria-disabled={busy !== null}>
          {hasPhoto ? photoMessages.change : photoMessages.add}
        </label>
        {hasPhoto ? (
          <button
            type="button"
            className={styles.button}
            aria-disabled={busy !== null}
            onClick={() => {
              if (busy) return;
              void run("removing", onRemove, photoMessages.removed);
            }}
          >
            {photoMessages.remove}
          </button>
        ) : null}
      </div>
      <p id={hintId} className={styles.hint}>
        {photoMessages.hint}
      </p>
      <p role="status" className={styles.status}>
        {status}
      </p>
      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
