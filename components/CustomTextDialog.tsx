import { useState } from "react";
import { cleanText } from "@/lib/words";

type Props = {
  /** The text saved before, to edit it. */
  text: string;
  /** Gets the pasted text already cleaned, never empty. */
  onSave: (text: string) => void;
  onClose: () => void;
};

/** Modal to paste your own text; it is cleaned to what the keyboard can type. */
export function CustomTextDialog({ text, onSave, onClose }: Props) {
  const [empty, setEmpty] = useState(false);

  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) {
          el.showModal();
          el.querySelector("textarea")?.focus();
        }
      }}
      onClose={onClose}
      aria-label="mi texto"
      className="m-auto w-[min(720px,92vw)] rounded-2xl bg-bg p-8 text-ink shadow-2xl backdrop:bg-black/60"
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
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const raw = new FormData(e.currentTarget).get("text");
          const clean = cleanText(typeof raw === "string" ? raw : "");
          if (clean === "") setEmpty(true);
          else onSave(clean);
        }}
      >
        <label htmlFor="custom-text" className="text-[13px] text-sub">
          pegá tu texto
        </label>
        <textarea
          id="custom-text"
          name="text"
          defaultValue={text}
          rows={8}
          spellCheck={false}
          onChange={() => setEmpty(false)}
          className="w-full resize-y rounded-md bg-key p-3 text-[15px] leading-relaxed text-ink outline-none focus:outline-2 focus:outline-accent"
        />
        <div className="flex items-center justify-between gap-4">
          <p role="alert" className="text-[13px] text-error">
            {empty && "no quedó nada para tipear"}
          </p>
          <button
            type="submit"
            className="rounded-md bg-key px-4 py-1.5 text-ink hover:bg-key-edge"
          >
            jugar
          </button>
        </div>
      </form>
    </dialog>
  );
}
