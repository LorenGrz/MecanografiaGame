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
      className="enter flex flex-col items-center gap-[calc(var(--u)*0.6)]"
    >
      <div className="flex flex-col items-center gap-[calc(var(--u)*0.12)]">
        <p className="flex flex-col items-center">
          <span className="text-[calc(var(--u)*2.6)] leading-none font-bold text-accent tabular-nums">
            {stats.wpm}
          </span>
          <span className={`${label} tracking-[0.3em]`}>ppm</span>
        </p>
        {best !== undefined && (
          <p
            className={`text-[max(12px,calc(var(--u)*0.24))] ${record ? "text-accent" : "text-sub"}`}
          >
            {record ? "nuevo récord" : `récord ${best} ppm`}
          </p>
        )}
      </div>

      <dl className="flex divide-x divide-key">
        {metrics.map(({ term, value, bad }) => (
          <div
            key={term}
            className="flex w-[calc(var(--u)*2.6)] flex-col items-center gap-1"
          >
            <dt className={label}>{term}</dt>
            <dd
              className={`text-[calc(var(--u)*0.5)] tabular-nums ${bad ? "text-error" : ""}`}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className={`flex items-center gap-6 ${label}`}>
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
