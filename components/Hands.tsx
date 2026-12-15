import type { Finger } from "@/lib/keymap";

type Props = { active: readonly Finger[] };

// Finger rects of the left hand, pinky to index: [finger offset (L5..L2), x, top].
const FINGERS = [
  [5, 20, 40],
  [4, 48, 24],
  [3, 76, 16],
  [2, 104, 24],
] as const;

function Hand({
  side,
  active,
}: {
  side: "L" | "R";
  active: readonly Finger[];
}) {
  const fill = (f: Finger) =>
    active.includes(f) ? "var(--color-accent)" : "var(--color-key)";
  return (
    <g
      transform={
        side === "L" ? "translate(36 0)" : "translate(364 0) scale(-1 1)"
      }
    >
      {FINGERS.map(([n, x, top]) => (
        <rect
          key={n}
          x={x}
          y={top}
          width={24}
          height={100 - top}
          rx={12}
          fill={fill(`${side}${n}` as Finger)}
          className="transition-[fill] duration-100"
        />
      ))}
      <rect
        x={128}
        y={74}
        width={24}
        height={54}
        rx={12}
        transform="rotate(-38 140 120)"
        fill={fill("T")}
        className="transition-[fill] duration-100"
      />
      <rect
        x={16}
        y={84}
        width={118}
        height={56}
        rx={24}
        fill="var(--color-key)"
      />
    </g>
  );
}

/** Two flat hands under the keyboard; the fingers that must press next light up. */
export function Hands({ active }: Props) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 140"
      className="h-auto w-[clamp(220px,28vw,360px)]"
    >
      <Hand side="L" active={active} />
      <Hand side="R" active={active} />
    </svg>
  );
}
