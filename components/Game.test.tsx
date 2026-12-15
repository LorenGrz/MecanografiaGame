// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Game } from "./Game";

const target = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-i]")]
    .map((s) => s.textContent)
    .join("");

const field = () => screen.getByLabelText("escribí el texto");

const type = (text: string) => {
  const el = field();
  for (const ch of text) {
    (el as HTMLInputElement).value = ch;
    fireEvent.input(el);
  }
};

describe("Game", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/?e=1");
  });
  afterEach(cleanup);

  it("should mark a wrong key red and ask for backspace when the user mistypes", () => {
    const { container } = render(<Game />);
    const text = target(container);
    const wrongChar = text[0] === "f" ? "j" : "f";

    type(wrongChar);
    expect(container.querySelector('[data-i="0"]')?.className).toContain(
      "text-error",
    );
    expect(container.querySelector("[data-next]")?.textContent).toBe("⌫");

    fireEvent.keyDown(field(), { key: "Backspace", code: "Backspace" });
    type(text[0] ?? "");
    expect(container.querySelector('[data-i="0"]')?.className).toContain(
      "text-ink",
    );
  });

  it("should show the result and save the lesson when the text is typed correctly", () => {
    const { container } = render(<Game />);
    type(target(container));

    expect(screen.getByText("ppm")).toBeTruthy();
    expect(screen.getByText("precisión")).toBeTruthy();
    expect(localStorage.getItem("mecanografia:v1")).toContain('"best":{"0"');

    fireEvent.keyDown(field(), { key: "Enter", code: "Enter" });
    expect(window.location.search).toBe("?e=2");
  });
});
