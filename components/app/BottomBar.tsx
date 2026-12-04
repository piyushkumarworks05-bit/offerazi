import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { STEP_META, nextStep, prevStep, stepHref, type Step } from "@/lib/steps";

type Action = { href: string; label: string; icon?: string };

/**
 * Sticky bar at the bottom of every step page: 72px, solid.
 * Back (secondary) on the left, the one main button on the right, an optional
 * status line or "mark done" control in between.
 */
export function BottomBar({
  jobId,
  step,
  next,
  middle,
  nextVariant = "primary",
}: {
  jobId: string;
  step: Step;
  /** The main button. Omit when the page's main action lives in the page itself. */
  next?: Action | null;
  middle?: React.ReactNode;
  /** Use "secondary" when the page already has its main button above. */
  nextVariant?: "primary" | "secondary";
}) {
  const prev = prevStep(step);
  return (
    <nav
      aria-label="Step navigation"
      data-bottombar
      className="sticky bottom-0 z-30 -mx-page mt-12 flex min-h-bottombar flex-wrap items-center justify-between gap-3 border-t border-line bg-bg px-page py-3"
    >
      {prev ? (
        <Link
          href={stepHref(jobId, prev)}
          aria-label={`Back to ${STEP_META[prev].label}`}
          className={buttonClasses("secondary", "md", "shrink-0 max-sm:px-4")}
        >
          <Icon name="arrow_back" className="icon-md" />
          <span className="max-sm:hidden">{STEP_META[prev].label}</span>
          <span className="sm:hidden">Back</span>
        </Link>
      ) : (
        <span />
      )}
      {middle && (
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-muted max-md:order-first max-md:basis-full max-md:justify-start">
          {middle}
        </div>
      )}
      {next ? (
        <Link href={next.href} className={buttonClasses(nextVariant, "md", "shrink-0")}>
          {next.label}
          <Icon name={next.icon ?? "arrow_forward"} className="icon-md" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/** Next prep step as the bar's main button (or null when the scorecard is still locked). */
export function nextStepAction(jobId: string, step: Step, scorecardUnlocked: boolean): Action | null {
  const n = nextStep(step);
  if (!n || (n === "scorecard" && !scorecardUnlocked)) return null;
  return { href: stepHref(jobId, n), label: `Next: ${STEP_META[n].label}` };
}
