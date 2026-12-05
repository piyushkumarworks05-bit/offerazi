/**
 * Naisha's video feed: a flat, fictional cartoon of the AI interviewer in a studio set.
 * Drawn in SVG so there is no real person, product UI or logo in the frame.
 * When she is speaking her mouth moves (skipped under reduced motion).
 */
export default function NaishaFeed({ speaking }: { speaking: boolean }) {
  return (
    <svg
      role="img"
      aria-label="Naisha, the AI hiring manager, on a voice call"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full block"
    >
      <defs>
        <radialGradient id="nf-spot" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#2a2f2b" />
          <stop offset="100%" stopColor="#0c0f0d" />
        </radialGradient>
        <linearGradient id="nf-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffb627" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#ffb627" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Studio backdrop */}
      <rect width="1600" height="900" fill="url(#nf-spot)" />
      <g opacity="0.5">
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={i * 190 - 40} y="0" width="80" height="900" className={i % 2 ? "fill-violet" : "fill-pink"} opacity="0.08" />
        ))}
      </g>
      <polygon points="620,0 980,0 1180,900 420,900" fill="url(#nf-beam)" />
      {/* Clapper-board stripe on the back wall */}
      <g transform="translate(1180 120) rotate(-8)" opacity="0.9">
        <rect width="260" height="60" rx="8" className="fill-ink" stroke="#2c302d" strokeWidth="4" />
        {Array.from({ length: 6 }, (_, i) => (
          <polygon key={i} points={`${i * 44 + 8},8 ${i * 44 + 30},8 ${i * 44 + 14},52 ${i * 44 - 8},52`} className="fill-paper" opacity="0.85" />
        ))}
      </g>
      {/* Stars */}
      <text x="250" y="210" className="fill-gold" fontSize="64" opacity="0.7">★</text>
      <text x="1320" y="620" className="fill-lime" fontSize="44" opacity="0.6">✦</text>

      {/* Naisha */}
      <g transform="translate(800 0)">
        {/* Shoulders / blazer */}
        <path d="M-330 900 C-320 700 -200 640 -90 620 L90 620 C200 640 320 700 330 900 Z" className="fill-violet" />
        <path d="M-90 620 L0 760 L90 620 Z" className="fill-paper" />
        <path d="M-90 620 L-20 900 L-130 900 L-160 660 Z" className="fill-violet-deep" opacity="0.7" />
        <path d="M90 620 L20 900 L130 900 L160 660 Z" className="fill-violet-deep" opacity="0.7" />
        {/* Neck */}
        <rect x="-45" y="520" width="90" height="120" rx="30" fill="#b9774f" />
        {/* Hair back */}
        <path d="M-175 380 C-190 220 -100 150 0 150 C100 150 190 220 175 380 L185 560 C120 600 -120 600 -185 560 Z" className="fill-ink" />
        {/* Face */}
        <ellipse cx="0" cy="390" rx="135" ry="160" fill="#c98a5e" />
        {/* Fringe */}
        <path d="M-140 330 C-120 210 -30 185 30 195 C110 205 150 260 140 320 C80 280 10 270 -40 300 C-80 320 -120 330 -140 330 Z" className="fill-ink" />
        {/* Brows and eyes */}
        <path d="M-80 345 Q-55 330 -30 345" stroke="#0f1210" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M30 345 Q55 330 80 345" stroke="#0f1210" strokeWidth="9" strokeLinecap="round" fill="none" />
        <ellipse cx="-55" cy="380" rx="11" ry="14" className="fill-ink" />
        <ellipse cx="55" cy="380" rx="11" ry="14" className="fill-ink" />
        {/* Cheeks */}
        <circle cx="-85" cy="440" r="20" className="fill-pink" opacity="0.35" />
        <circle cx="85" cy="440" r="20" className="fill-pink" opacity="0.35" />
        {/* Mouth */}
        <ellipse cx="0" cy="470" rx="34" ry="10" style={{ transformBox: "fill-box", transformOrigin: "center" }} className={`fill-pink-deep ${speaking ? "motion-safe:animate-[nf-talk_0.35s_ease-in-out_infinite_alternate]" : ""}`} />
        {/* Headset */}
        <path d="M-140 380 C-150 250 150 250 140 380" stroke="#0f1210" strokeWidth="14" fill="none" />
        <rect x="-160" y="360" width="34" height="70" rx="14" className="fill-lime" />
        <path d="M-145 425 C-140 480 -90 500 -40 495" stroke="#0f1210" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="-38" cy="495" r="10" className="fill-lime" />
      </g>
      <style>{`@keyframes nf-talk { from { transform: scaleY(0.6); } to { transform: scaleY(2.4); } }`}</style>
    </svg>
  );
}
