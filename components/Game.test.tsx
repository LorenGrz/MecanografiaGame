// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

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

  it("should clear the typed text when Tab restarts the lesson", () => {
    const { container } = render(<Game />);
    type(target(container).slice(0, 3));
    expect(container.querySelectorAll(".text-ink[data-i]").length).toBe(3);

    fireEvent.keyDown(field(), { key: "Tab", code: "Tab" });
    expect(container.querySelectorAll(".text-ink[data-i]").length).toBe(0);
  });

  it("should delete back to the last space when ctrl+backspace is pressed", () => {
    const { container } = render(<Game />);
    const text = target(container);
    const space = text.indexOf(" ");
    type(text.slice(0, space + 2));

    fireEvent.keyDown(field(), {
      key: "Backspace",
      code: "Backspace",
      ctrlKey: true,
    });
    expect(container.querySelectorAll(".text-ink[data-i]").length).toBe(
      space + 1,
    );
  });

  it("should end a timed text when the time is up", () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({
        settings: { mode: "text", textKind: "time", amount: 15 },
      }),
    );
    window.history.replaceState(null, "", "/");
    const { container } = render(<Game />);
    type(target(container).slice(0, 5));
    expect(screen.queryByText("ppm")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(15_200);
    });
    expect(screen.getByText("ppm")).toBeTruthy();
    expect(screen.getByText("15s")).toBeTruthy();
  });

  it("should save the mode, language and sound when the options change", () => {
    render(<Game />);
    fireEvent.click(screen.getByRole("button", { name: "texto" }));
    fireEvent.click(screen.getByRole("button", { name: "en" }));
    fireEvent.click(screen.getByRole("button", { name: "silenciar" }));

    const saved = localStorage.getItem("mecanografia:v1") ?? "";
    expect(saved).toContain('"mode":"text"');
    expect(saved).toContain('"lang":"en"');
    expect(saved).toContain('"sound":false');
    expect(window.location.search).toBe("?modo=texto");
  });

  it("should open the chosen lesson when it is picked in the grid", () => {
    render(<Game />);
    fireEvent.click(
      screen.getByRole("button", { name: "ejercicio 1, elegir otro" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "23" }));

    expect(window.location.search).toBe("?e=23");
    expect(
      screen.getByRole("button", { name: "ejercicio 23, elegir otro" }),
    ).toBeTruthy();
  });

  it("should move focus to the options when Escape is pressed in the text", () => {
    render(<Game />);
    field().focus();
    fireEvent.keyDown(field(), { key: "Escape", code: "Escape" });
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "lecciones" }),
    );
  });
});
