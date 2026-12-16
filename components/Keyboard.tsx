import { rowsFor } from "@/lib/keymap";
import type { LayoutId } from "@/lib/layouts";

type Props = {
  next: readonly string[];
  down: string | null;
  wrong: boolean;
  layout: LayoutId;
};

const GAP = "calc(var(--u) * 0.12)";

/** Big on-screen keyboard with the chosen layout's chars: the keys to press next glow, the key being pressed sinks. */
export function Keyboard({ next, down, wrong, layout }: Props) {
  return (
    <div
      aria-hidden
      className="flex flex-col items-center select-none"
      style={{ gap: GAP }}
    >
      {rowsFor(layout).map((row, r) => (
        <div key={r} className="flex" style={{ gap: GAP }}>
          {row.map((key) => {
            const w = key.width ?? 1;
            const home = key.code === "KeyF" || key.code === "KeyJ";
            return (
              <div
                key={key.code}
                className="keycap relative flex items-center justify-center"
                style={{ width: `calc(var(--u) * ${w} + ${GAP} * ${w - 1})` }}
                data-next={next.includes(key.code) || undefined}
                data-down={down === key.code || undefined}
                data-wrong={(down === key.code && wrong) || undefined}
              >
                {key.label}
                {home && (
                  <span className="absolute bottom-[18%] h-[3px] w-[22%] rounded-full bg-current opacity-60" />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
