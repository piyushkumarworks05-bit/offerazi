import { NextResponse } from "next/server";
import { createClient, getUser } from "@/lib/supabase/server";
import { readResult } from "@/lib/resume";
import { buildFinal } from "@/lib/resume-core";
import { resumeDocx, resumePdf } from "@/lib/resume-export";

export const dynamic = "force-dynamic";

function fileSlug(s: string) {
  return s.normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 40) || "resume";
}

/** Downloads the final résumé (CV + accepted changes + confirmed skills) as PDF or DOCX. */
export async function GET(_req: Request, { params }: { params: Promise<{ jobId: string; format: string }> }) {
  const { jobId, format } = await params;
  if (format !== "pdf" && format !== "docx") return new NextResponse("Not found", { status: 404 });
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL(`/login?next=/app/jobs/${jobId}/resume`, _req.url));
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const [{ data: job }, { data: row }] = await Promise.all([
    supabase.from("jobs").select("company_name, role_title").eq("id", jobId).maybeSingle(),
    supabase.from("resume_results").select("*").eq("job_id", jobId).maybeSingle(),
  ]);
  if (!job || !row || row.status !== "done") {
    return new NextResponse("Your tailored résumé isn't ready yet. Go back and tailor it first.", { status: 409 });
  }
  const r = readResult(row);
  const final = buildFinal(r.sections, r.changes, r.choices, r.missing);
  const name = final[0]?.heading === null ? (final[0].blocks[0]?.text ?? "Resume") : "Resume";
  const title = `${name} - ${job.role_title} - ${job.company_name}`;
  const filename = `Resume-${fileSlug(name)}-${fileSlug(job.company_name)}.${format}`;

  const body = format === "pdf" ? await resumePdf(final, title) : await resumeDocx(final, title);
  return new NextResponse(Buffer.from(body), {
    headers: {
      "Content-Type": format === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
