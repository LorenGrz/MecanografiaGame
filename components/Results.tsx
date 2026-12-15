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
  const record = best !== undefined && stats.wpm >= best;
  return (
    <section
      aria-live="polite"
      className="flex flex-col items-center gap-8 py-4"
    >
      <p className="flex items-baseline gap-3">
        <span className="text-[96px] leading-none font-bold text-accent">
          {stats.wpm}
        </span>
        <span className="text-xl text-sub">ppm</span>
      </p>
      <dl className="grid grid-cols-3 gap-x-12 gap-y-1 text-center">
        <dt className="text-sm text-sub">precisión</dt>
        <dt className="text-sm text-sub">errores</dt>
        <dt className="text-sm text-sub">tiempo</dt>
        <dd className="text-2xl">{stats.accuracy}%</dd>
        <dd className={`text-2xl ${stats.errors > 0 ? "text-error" : ""}`}>
          {stats.errors}
        </dd>
        <dd className="text-2xl">{stats.seconds}s</dd>
      </dl>
      {best !== undefined && (
        <p className="text-sm text-sub">
          {record ? "nuevo récord" : `récord ${best} ppm`}
        </p>
      )}
      <div className="flex gap-6 text-sm text-sub">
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
