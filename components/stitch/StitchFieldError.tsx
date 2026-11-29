/**
 * Inline field message. Stitch has no design for per-field errors, so this reuses
 * the Stitch error banner's pink text at body-sm size. Renders nothing when there is no error.
 */
export function StitchFieldError({ id, msg }: { id: string; msg?: string | null }) {
  if (!msg) return null;
  return (
    <p id={id} role="alert" className="font-body-sm text-body-sm text-pink-fg">
      {msg}
    </p>
  );
}
