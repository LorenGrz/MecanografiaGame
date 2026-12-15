import { ROWS } from "@/lib/keymap";

type Props = {
  next: readonly string[];
  down: string | null;
  wrong: boolean;
};

const GAP = "calc(var(--u) * 0.12)";

/** Big on-screen US keyboard: the keys to press next glow, the key being pressed sinks. */
export function Keyboard({ next, down, wrong }: Props) {
  return (
    <div
      aria-hidden
      className="flex flex-col items-center select-none"
      style={{
        gap: GAP,
        ["--u" as string]:
          "clamp(28px, min(calc((100vw - 80px) / 17), calc((100vh - 400px) / 6.5)), 64px)",
      }}
    >
      {ROWS.map((row, r) => (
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
