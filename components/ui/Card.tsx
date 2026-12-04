import { cn } from "@/lib/cn";

type Tone = "default" | "highlight" | "paper";
type Pad = "none" | "sm" | "md" | "lg";

const TONES: Record<Tone, string> = {
  // Solid surface with a hairline: cards never use glass (only the sidebar does).
  default: "border border-line bg-panel text-fg",
  // The "Next up" style card: same surface, lime edge on the left.
  highlight: "border border-line border-l-4 border-l-action bg-panel text-fg",
  // The ticket/paper card, for the one theatrical moment on a screen.
  paper: "bg-paper text-on-paper",
};

const PADS: Record<Pad, string> = { none: "", sm: "p-4", md: "p-6", lg: "p-8" };

type CardProps<T extends React.ElementType> = {
  as?: T;
  tone?: Tone;
  pad?: Pad;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">;

/** The one card: 20px corners, solid surface, 24px padding by default. */
export function Card<T extends React.ElementType = "div">({ as, tone = "default", pad = "md", className, children, ...rest }: CardProps<T>) {
  const Tag = (as ?? "div") as React.ElementType;
  return (
    <Tag className={cn("rounded-panel", TONES[tone], PADS[pad], className)} {...rest}>
      {children}
    </Tag>
  );
}

/** Small header row for a card: title on the left, optional action on the right. */
export function CardHeader({ title, action, className }: { title: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-4", className)}>
      <h3 className="text-h3 font-sans">{title}</h3>
      {action}
    </div>
  );
}
