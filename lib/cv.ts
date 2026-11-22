import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, JobRow } from "@/lib/database.types";

export const CV_UNREADABLE =
  "We couldn't find any text in your CV. It may be a scanned image or a photo. Upload a PDF or DOCX where you can select the text.";
export const CV_BROKEN = "We couldn't open your CV file. Save it again as PDF or DOCX and upload it here.";
const MAX_CHARS = 30_000;

export type CvResult = { ok: true; text: string } | { ok: false; message: string };

async function extract(bytes: Uint8Array, isDocx: boolean): Promise<string> {
  if (isDocx) {
    const mammoth = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return value;
  }
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes);
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

/** Downloads the job's CV from the private bucket (as the signed-in user) and extracts its text. */
export async function readCvText(supabase: SupabaseClient<Database>, job: Pick<JobRow, "cv_path">): Promise<CvResult> {
  if (!job.cv_path) return { ok: false, message: "We couldn't find your CV. Upload it here." };
  const { data, error } = await supabase.storage.from("cvs").download(job.cv_path);
  if (error || !data) {
    console.error("[cv] download failed:", error?.message);
    return { ok: false, message: "We couldn't fetch your CV just now. Try again." };
  }
  let text: string;
  try {
    text = await extract(new Uint8Array(await data.arrayBuffer()), job.cv_path.endsWith(".docx"));
  } catch (err) {
    console.error("[cv] extract failed:", err instanceof Error ? err.message : err);
    return { ok: false, message: CV_BROKEN };
  }
  const clean = text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const letters = clean.replace(/[^\p{L}]/gu, "").length;
  if (letters < 80) return { ok: false, message: CV_UNREADABLE };
  return { ok: true, text: clean.slice(0, MAX_CHARS) };
}
