import type { Stats } from "@/lib/engine";

type Props = {
  stats: Stats;
  best: number | undefined;
  onNext: () => void;
  onRepeat: () => void;
};

const Kbd = ({ children }: { children: string }) => (
  <kbd className="rounded-md border-b-2 border-key-edge bg-key px-2 py-0.5 text-ink">
    {children}
  </kbd>
);

const label = "text-[max(12px,calc(var(--u)*0.24))] text-sub";

export function Results({ stats, best, onNext, onRepeat }: Props) {
  const record = best !== undefined && stats.wpm > best;
  const metrics = [
    { term: "precisión", value: `${stats.accuracy}%`, bad: false },
    { term: "errores", value: String(stats.errors), bad: stats.errors > 0 },
    { term: "tiempo", value: `${stats.seconds}s`, bad: false },
  ];
  return (
    <section
      aria-live="polite"
      className="enter flex flex-col items-center gap-[calc(var(--u)*0.25)]"
    >
      {/* "ppm" hangs off the number, so the number itself stays centered. */}
      <p className="relative text-[calc(var(--u)*1.4)] leading-none font-bold text-accent tabular-nums">
        {stats.wpm}
        <span
          className={`absolute bottom-[0.08em] left-full ml-[calc(var(--u)*0.15)] font-normal tracking-[0.2em] ${label}`}
        >
          ppm
        </span>
      </p>

      <dl className="flex divide-x divide-key">
        {metrics.map(({ term, value, bad }) => (
          <div
            key={term}
            className="flex w-[max(5.5rem,calc(var(--u)*2.4))] flex-col items-center gap-0.5"
          >
            <dt className={label}>{term}</dt>
            <dd
              className={`text-[calc(var(--u)*0.42)] leading-tight tabular-nums ${bad ? "text-error" : ""}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div
        className={`flex flex-wrap items-center justify-center gap-x-6 gap-y-2 ${label}`}
      >
        {best !== undefined && (
          <p className={record ? "text-accent" : undefined}>
            {record ? "nuevo récord" : `récord ${best} ppm`}
          </p>
        )}
        <button
          type="button"
          onClick={onNext}
          className="flex items-center gap-2 hover:text-ink"
        >
          <Kbd>enter</Kbd> siguiente
        </button>
        <button
          type="button"
          onClick={onRepeat}
          className="flex items-center gap-2 hover:text-ink"
        >
          <Kbd>tab</Kbd> repetir
        </button>
      </div>
    </section>
  );
}
