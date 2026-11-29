import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Sticker } from "@/components/ui/Sticker";
import { PublicPage } from "@/components/marketing/PublicHeader";

export const metadata: Metadata = { title: "Scene not found" };

export default function NotFound() {
  return (
    <PublicPage>
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
        <Sticker tone="pink" rotate={-4}>Error 404 · Deleted scene</Sticker>
        <h1 className="mt-6 font-display text-7xl leading-none text-fg-strong uppercase sm:text-8xl">
          This scene <br />
          <span className="text-lime-fg">was cut.</span>
        </h1>
        <p className="mt-6 text-lg">The page you&apos;re looking for didn&apos;t make the final edit. It may have moved, or the link is wrong.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/" icon="home">Back to the lobby</ButtonLink>
          <ButtonLink href="/app" variant="dark">Go to my prep</ButtonLink>
        </div>
      </div>
    </PublicPage>
  );
}
