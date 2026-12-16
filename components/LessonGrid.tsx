import type { LayoutId } from "@/lib/layouts";
import { lessonKeys, LESSONS, PART_STARTS } from "@/lib/lessons";
import type { Best } from "@/lib/storage";
import { Modal } from "./Modal";

type Props = {
  current: number;
  best: Best;
  layout: LayoutId;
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
export function LessonGrid({ current, best, layout, onPick, onClose }: Props) {
  return (
    <Modal label="ejercicios" onClose={onClose}>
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
                      title={`${lessonKeys(keys, layout)}${done ? ` · ${best[i]} ppm` : ""}`}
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
    </Modal>
  );
}
