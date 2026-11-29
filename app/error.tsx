"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Sticker } from "@/components/ui/Sticker";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center px-4 py-24 text-center">
      <Sticker tone="gold" rotate={3}>Technical difficulties</Sticker>
      <h1 className="mt-6 font-display text-6xl leading-none text-fg-strong uppercase sm:text-7xl">
        The reel <span className="text-pink-fg">snapped.</span>
      </h1>
      <p className="mt-6 max-w-lg text-lg">Something went wrong on our side. Your prep is safe. Try again, or head back to the lobby.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={reset} icon="refresh">Try again</Button>
        <Link href="/" className="inline-flex h-11 items-center rounded-field border-2 border-line px-6 text-sm font-bold uppercase hover:border-muted">
          Back to the lobby
        </Link>
      </div>
      {error.digest && <p className="mt-6 font-mono text-xs text-muted">Reference: {error.digest}</p>}
    </main>
  );
}
