/** The faux ticket barcode from the Stitch screens. */
const BARS: [number, number][] = [
  [0, 3], [5, 1], [8, 4], [14, 2], [18, 1], [22, 5], [30, 2], [35, 1], [38, 3], [44, 6], [52, 2], [56, 1], [60, 4], [67, 1], [71, 3],
  [76, 5], [84, 1], [87, 3], [93, 2], [98, 4], [105, 1], [108, 6], [116, 2], [120, 3], [126, 1], [130, 5], [138, 2], [142, 4], [148, 1],
  [152, 3], [157, 3],
];

export function Barcode({ className = "h-8 w-40 text-on-surface opacity-80" }: { className?: string }) {
  return (
    <svg aria-hidden className={className} fill="currentColor" viewBox="0 0 160 32">
      {BARS.map(([x, w]) => (
        <rect key={x} x={x} y={0} width={w} height={32} />
      ))}
    </svg>
  );
}
