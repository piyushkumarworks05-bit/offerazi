import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Dev-only: serves the design-audit screenshots (docs/design-audit/*.png) so /dev/styleguide
 * can show "before" pictures without copying them into public/. 404 in production.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (process.env.NODE_ENV === "production" || !/^[\w-]+\.png$/.test(file)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const bytes = await readFile(path.join(process.cwd(), "docs", "design-audit", file));
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": "image/png", "Cache-Control": "no-store" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
