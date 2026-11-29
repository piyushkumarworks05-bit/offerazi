/** The slow-spinning pink→gold ray backdrop, copied from the Stitch login/upload screens. */
export function Sunburst() {
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none opacity-20 flex items-center justify-center overflow-hidden">
      <svg className="w-[1200px] h-[1200px] animate-[spin_120s_linear_infinite]" fill="none" viewBox="0 0 1000 1000">
        <defs>
          <radialGradient cx="50%" cy="50%" id="sunburstGrad" r="50%">
            <stop offset="0%" style={{ stopColor: "var(--c-pink)" }} stopOpacity="0.8" />
            <stop offset="60%" style={{ stopColor: "var(--c-gold)" }} stopOpacity="0.2" />
            <stop offset="100%" style={{ stopColor: "var(--c-ink)" }} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M500 500 L440 0 L560 0 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L750 60 L830 150 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L940 250 L1000 370 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L1000 560 L940 680 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L810 820 L700 910 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L560 1000 L440 1000 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L260 930 L160 840 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L60 720 L0 600 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L0 440 L60 320 Z" fill="url(#sunburstGrad)" />
        <path d="M500 500 L180 180 L290 90 Z" fill="url(#sunburstGrad)" />
      </svg>
    </div>
  );
}
