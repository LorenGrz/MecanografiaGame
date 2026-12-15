/** The name with a blinking caret, as if it had just been typed. */
export function Wordmark() {
  return (
    <>
      mecanografía
      <span
        aria-hidden
        className="wordmark-caret ml-[0.06em] inline-block h-[1.1em] w-[0.16em] translate-y-[0.18em] rounded-full bg-accent"
      />
    </>
  );
}
