import type { ReactNode } from "react";

type Props = {
  label: string;
  onClose: () => void;
  children: ReactNode;
};

/** Modal dialog with a close ×; focus goes to an element marked `data-autofocus`, if any. */
export function Modal({ label, onClose, children }: Props) {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) {
          el.showModal();
          el.querySelector<HTMLElement>("[data-autofocus]")?.focus();
        }
      }}
      onClose={onClose}
      aria-label={label}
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
      {children}
    </dialog>
  );
}
