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

export function Results({ stats, best, onNext, onRepeat }: Props) {
  const record = best !== undefined && stats.wpm > best;
  return (
    <section
      aria-live="polite"
      className="enter flex flex-col items-center gap-[calc(var(--u)*0.3)]"
    >
      <div className="flex items-center gap-[calc(var(--u)*0.8)]">
        <p className="flex items-baseline gap-2">
          <span className="text-[calc(var(--u)*1.5)] leading-none font-bold text-accent">
            {stats.wpm}
          </span>
          <span className="text-[calc(var(--u)*0.3)] text-sub">ppm</span>
        </p>
        <dl className="flex gap-[calc(var(--u)*0.6)] text-center">
          {[
            { term: "precisión", value: `${stats.accuracy}%`, bad: false },
            {
              term: "errores",
              value: String(stats.errors),
              bad: stats.errors > 0,
            },
            { term: "tiempo", value: `${stats.seconds}s`, bad: false },
          ].map(({ term, value, bad }) => (
            <div key={term} className="flex flex-col gap-1">
              <dt className="text-[max(12px,calc(var(--u)*0.22))] text-sub">
                {term}
              </dt>
              <dd
                className={`text-[calc(var(--u)*0.38)] ${bad ? "text-error" : ""}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-center gap-6 text-[max(12px,calc(var(--u)*0.22))] text-sub">
        {best !== undefined && (
          <p>{record ? "nuevo récord" : `récord ${best} ppm`}</p>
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
