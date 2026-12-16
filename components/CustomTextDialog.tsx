import { useState } from "react";
import type { LayoutId } from "@/lib/layouts";
import { fitText, normalizeText } from "@/lib/words";
import { Modal } from "./Modal";

type Props = {
  /** The text saved before, to edit it. */
  text: string;
  /** The keyboard it will be played on: the text must keep something it can type. */
  layout: LayoutId;
  /** Gets the pasted text tidied up, never empty on this keyboard. */
  onSave: (text: string) => void;
  onClose: () => void;
};

/** Modal to paste your own text; it is cleaned to what the keyboard can type. */
export function CustomTextDialog({ text, layout, onSave, onClose }: Props) {
  const [empty, setEmpty] = useState(false);

  return (
    <Modal label="mi texto" onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const raw = new FormData(e.currentTarget).get("text");
          const clean = normalizeText(typeof raw === "string" ? raw : "");
          if (fitText(clean, layout) === "") setEmpty(true);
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
          data-autofocus
          onChange={() => setEmpty(false)}
          className="w-full resize-y rounded-md bg-key p-3 text-[13px] leading-relaxed text-ink outline-none focus:outline-2 focus:outline-accent"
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
    </Modal>
  );
}
