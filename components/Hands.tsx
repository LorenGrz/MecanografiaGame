import type { Finger } from "@/lib/keymap";

type Props = { active: readonly Finger[] };

// Left hand, traced from a real hand and simplified. Each finger grows from a point on the
// knuckle line: [finger (L5..L2, then T), base x, base y, length, tilt in degrees, base width, tip width].
const FINGERS = [
  ["5", 46, 122, 62, -16, 27, 21],
  ["4", 76, 108, 86, -7, 30, 24],
  ["3", 106, 104, 97, 2, 31, 25],
  ["2", 136, 110, 85, 12, 30, 24],
  ["T", 154, 152, 60, 42, 33, 25],
] as const;

// Drawn over the finger roots so every finger seems to grow out of it; curves inward between the
// index and the thumb.
const PALM =
  "M36 128 C36 112 70 100 106 100 C130 100 146 104 150 116 Q150 132 158 140 L150 180 Q142 202 118 204 L70 204 Q48 202 42 180 Z";

/** A finger pointing up from (0, 0) and narrowing to a round tip; its root hides under the palm. */
const fingerPath = (length: number, base: number, tip: number) =>
  `M${-base / 2} 34 L${-tip / 2} ${tip / 2 - length} A${tip / 2} ${tip / 2} 0 0 1 ${tip / 2} ${tip / 2 - length} L${base / 2} 34 Z`;

function Hand({
  side,
  active,
}: {
  side: "L" | "R";
  active: readonly Finger[];
}) {
  return (
    <g
      transform={
        side === "L" ? "translate(4 12)" : "translate(440 12) scale(-1 1)"
      }
    >
      {FINGERS.map(([n, x, y, length, tilt, base, tip]) => {
        const finger = (n === "T" ? "T" : `${side}${n}`) as Finger;
        return (
          <path
            key={n}
            data-finger={finger}
            d={fingerPath(length, base, tip)}
            transform={`translate(${x} ${y}) rotate(${tilt})`}
            fill={
              active.includes(finger)
                ? "var(--color-accent)"
                : "var(--color-key)"
            }
            stroke="var(--color-bg)"
            strokeWidth={4}
            paintOrder="stroke"
            className="transition-[fill] duration-100"
          />
        );
      })}
      <path d={PALM} fill="var(--color-key)" />
    </g>
  );
}

/** Two flat hands under the keyboard; the fingers that must press next light up. */
export function Hands({ active }: Props) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 444 220"
      className="h-auto w-[calc(var(--u)*7)]"
    >
      <Hand side="L" active={active} />
      <Hand side="R" active={active} />
    </svg>
  );
}
