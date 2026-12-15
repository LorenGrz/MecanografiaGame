// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TypingText } from "./TypingText";

const char = (c: HTMLElement, i: number) =>
  c.querySelector<HTMLElement>(`[data-i="${i}"]`);

describe("TypingText", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("should keep each space with the word before it when the text is split into words", () => {
    const { container } = render(
      <TypingText target="ab cd ef" typed="" typing={false} />,
    );
    expect(char(container, 2)?.parentElement?.textContent).toBe("ab ");
    expect(char(container, 5)?.parentElement?.textContent).toBe("cd ");
    expect(char(container, 6)?.parentElement?.textContent).toBe("ef");
  });

  it("should put the caret on the space at the end of the line when that space is next", () => {
    // jsdom has no layout: "cd" wraps to a second line 30px down, "ab " stays on the first.
    const index = (el: HTMLElement) => Number(el.dataset.i ?? -1);
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
      function (this: HTMLElement) {
        return index(this) >= 3 ? 30 : 0;
      },
    );
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(
      function (this: HTMLElement) {
        const i = index(this);
        return (i >= 3 ? i - 3 : i) * 10;
      },
    );
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(30);
    const { container } = render(
      <TypingText target="ab cd" typed="ab" typing />,
    );
    expect(
      container.querySelector<HTMLElement>(".caret")?.style.transform,
    ).toBe("translate(20px, 0px)");
  });
});
