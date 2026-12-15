import { LESSONS, PART_STARTS } from "@/lib/lessons";
import type { Best } from "@/lib/storage";

type Props = {
  current: number;
  best: Best;
  onPick: (lesson: number) => void;
  onClose: () => void;
};

const PARTS = [
  "fila base",
  "fila superior",
  "base y superior",
  "fila inferior",
  "base e inferior",
  "por dedos",
  "números",
  "repaso",
];

/** Modal grid of the 76 lessons by part; done ones are filled, the current one outlined. */
export function LessonGrid({ current, best, onPick, onClose }: Props) {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={onClose}
      aria-label="ejercicios"
      className="m-auto max-h-[90vh] w-[min(720px,92vw)] rounded-2xl bg-bg p-8 text-ink shadow-2xl backdrop:bg-black/60"
    >
      <form method="dialog" className="absolute top-4 right-4">
        <button
          type="submit"
          aria-label="cerrar"
          className="size-8 rounded-md text-xl leading-none text-sub hover:bg-key hover:text-ink"
        >
          ×
        </button>
      </form>
      <ol className="flex flex-col gap-5">
        {PART_STARTS.map((from, p) => {
          const to = PART_STARTS[p + 1] ?? LESSONS.length;
          return (
            <li
              key={from}
              className="grid grid-cols-[9rem_1fr] items-center gap-4"
            >
              <span className="text-[13px] text-sub">{PARTS[p]}</span>
              <div className="flex flex-wrap gap-1.5">
                {LESSONS.slice(from, to).map((keys, j) => {
                  const i = from + j;
                  const done = best[i] !== undefined;
                  return (
                    <button
                      key={i}
                      type="button"
                      title={`${keys}${done ? ` · ${best[i]} ppm` : ""}`}
                      aria-label={`${i + 1}${done ? ", hecho" : ""}`}
                      aria-current={i === current || undefined}
                      onClick={() => onPick(i)}
                      className={`size-9 rounded-md text-[13px] transition-colors ${
                        i === current
                          ? "outline-2 -outline-offset-2 outline-accent text-accent"
                          : done
                            ? "bg-key text-ink hover:bg-key-edge"
                            : "text-sub hover:bg-key hover:text-ink"
                      }`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
    </dialog>
  );
}
