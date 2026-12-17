// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playClick } from "@/lib/sound";
import { WORDS } from "@/lib/words";
import { Game } from "./Game";

vi.mock("@/lib/sound", () => ({ playClick: vi.fn() }));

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

const openOptions = () =>
  fireEvent.click(screen.getByRole("button", { name: "opciones" }));

describe("Game", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/?e=1");
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.mocked(playClick).mockClear();
  });

  const store = (settings: object) =>
    localStorage.setItem("mecanografia:v1", JSON.stringify({ settings }));

  it("should mark a wrong key red and ask for backspace when the user mistypes", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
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
    const { container } = render(<Game onHome={vi.fn()} />);
    type(target(container));

    expect(screen.getByText("ppm")).toBeTruthy();
    expect(screen.getByText("precisión")).toBeTruthy();
    expect(container.querySelector(".keycap")).not.toBeNull();
    expect(localStorage.getItem("mecanografia:v1")).toContain('"best":{"0"');

    fireEvent.keyDown(field(), { key: "Enter", code: "Enter" });
    expect(window.location.search).toBe("?e=2");
  });

  it("should clear the typed text when Tab restarts the lesson", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
    type(target(container).slice(0, 3));
    expect(container.querySelectorAll(".text-ink[data-i]").length).toBe(3);

    fireEvent.keyDown(field(), { key: "Tab", code: "Tab" });
    expect(container.querySelectorAll(".text-ink[data-i]").length).toBe(0);
  });

  it("should delete back to the last space when ctrl+backspace is pressed", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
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
    const { container } = render(<Game onHome={vi.fn()} />);
    type(target(container).slice(0, 5));
    expect(screen.queryByText("ppm")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(15_200);
    });
    expect(screen.getByText("ppm")).toBeTruthy();
    expect(screen.getByText("15s")).toBeTruthy();
  });

  it("should save the mode, language and sound when the options change", () => {
    render(<Game onHome={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "texto" }));
    openOptions();
    fireEvent.click(screen.getByRole("button", { name: "en" }));
    fireEvent.click(screen.getByRole("button", { name: "silenciar" }));

    const saved = localStorage.getItem("mecanografia:v1") ?? "";
    expect(saved).toContain('"mode":"text"');
    expect(saved).toContain('"lang":"en"');
    expect(saved).toContain('"sound":false');
    expect(window.location.search).toBe("?modo=texto");
  });

  it("should open the chosen lesson when it is picked in the grid", () => {
    render(<Game onHome={vi.fn()} />);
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
    render(<Game onHome={vi.fn()} />);
    field().focus();
    fireEvent.keyDown(field(), { key: "Escape", code: "Escape" });
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "lecciones" }),
    );
  });

  it("should light the accented letter after the dead key when typing Spanish", () => {
    const words = WORDS.es;
    vi.spyOn(Math, "random").mockReturnValue(
      (words.indexOf("más") + 0.5) / words.length,
    );
    store({ mode: "text", lang: "es" });
    window.history.replaceState(null, "", "/");
    const { container } = render(<Game onHome={vi.fn()} />);
    expect(target(container).startsWith("más")).toBe(true);

    type("m");
    expect(container.querySelector("[data-next]")?.textContent).toBe("'");
    fireEvent.keyDown(field(), { key: "Dead", code: "Quote" });
    expect(container.querySelector("[data-next]")?.textContent).toBe("a");
    type("á");
    expect(container.querySelector('[data-i="1"]')?.className).toContain(
      "text-ink",
    );
  });

  it("should show Spanish text without accents or ñ when they are turned off", () => {
    const words = WORDS.es;
    vi.spyOn(Math, "random").mockReturnValue(
      (words.indexOf("año") + 0.5) / words.length,
    );
    store({ mode: "text", lang: "es", accents: false });
    window.history.replaceState(null, "", "/");
    const { container } = render(<Game onHome={vi.fn()} />);
    expect(target(container).startsWith("ano")).toBe(true);
  });

  it("should play the pasted text, cleaned, when the player saves one", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    expect(document.activeElement).toBe(screen.getByLabelText("pegá tu texto"));
    fireEvent.change(screen.getByLabelText("pegá tu texto"), {
      target: { value: "“Mañana”\n  llueve" },
    });
    fireEvent.click(screen.getByRole("button", { name: "jugar" }));
    expect(target(container)).toBe('"Mañana" llueve');
    expect(window.location.search).toBe("?modo=propio");

    type('"Ma');
    expect(container.querySelector("[data-next]")?.textContent).toBe("n");
  });

  it("should keep the dialog open when the pasted text has nothing to type", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
    const before = target(container);
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    fireEvent.change(screen.getByLabelText("pegá tu texto"), {
      target: { value: "😀" },
    });
    fireEvent.click(screen.getByRole("button", { name: "jugar" }));
    expect(screen.getByRole("alert").textContent).toMatch(/nada/);
    expect(screen.getByRole("dialog", { name: "mi texto" })).toBeTruthy();
    expect(target(container)).toBe(before);
  });

  it("should keep the current mode when the dialog is closed without saving", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
    const before = target(container);
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    // The × and Escape both close the <dialog>; jsdom has no form method="dialog".
    act(() => screen.getByRole<HTMLDialogElement>("dialog").close());
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(target(container)).toBe(before);
    expect(window.location.search).toBe("?e=1");
  });

  it("should play the pasted text without accents or ñ when they are turned off", () => {
    store({ mode: "custom", customText: "Mañana más", accents: false });
    window.history.replaceState(null, "", "/?modo=propio");
    const { container } = render(<Game onHome={vi.fn()} />);
    expect(target(container)).toBe("Manana mas");
  });

  it("should send AltGr chars to the game when the text field lost focus", () => {
    render(<Game onHome={vi.fn()} />);
    field().blur();
    fireEvent.keyDown(document.body, {
      key: "ñ",
      code: "KeyN",
      ctrlKey: true,
      altKey: true,
    });
    expect(document.activeElement).toBe(field());
  });

  describe("Enter at the end of a line", () => {
    // jsdom has no layout: every char after the first space sits on a second line 30px down.
    const wrapAfter = (space: number) =>
      vi
        .spyOn(HTMLElement.prototype, "offsetTop", "get")
        .mockImplementation(function (this: HTMLElement) {
          return Number(this.dataset.i ?? -1) > space ? 30 : 0;
        });

    it("should type the space when the next char is the space that ends the line", () => {
      const { container } = render(<Game onHome={vi.fn()} />);
      const text = target(container);
      const space = text.indexOf(" ");
      wrapAfter(space);
      type(text.slice(0, space));
      fireEvent.keyDown(field(), { key: "Enter", code: "Enter" });
      expect(
        container.querySelector(`[data-i="${space}"]`)?.className,
      ).toContain("text-ink");
    });

    it("should do nothing when the next char is a letter at the end of the line", () => {
      const { container } = render(<Game onHome={vi.fn()} />);
      const text = target(container);
      const space = text.indexOf(" ");
      wrapAfter(space - 1);
      type(text.slice(0, space - 1));
      fireEvent.keyDown(field(), { key: "Enter", code: "Enter" });
      expect(
        container.querySelector(`[data-i="${space - 1}"]`)?.className,
      ).toContain("text-sub");
    });

    it("should do nothing when the next space does not end the line", () => {
      const { container } = render(<Game onHome={vi.fn()} />);
      const text = target(container);
      const space = text.indexOf(" ");
      wrapAfter(text.length);
      type(text.slice(0, space));
      fireEvent.keyDown(field(), { key: "Enter", code: "Enter" });
      expect(
        container.querySelector(`[data-i="${space}"]`)?.className,
      ).toContain("text-sub");
    });
  });

  it("should play a click per key only when the sound is on", () => {
    const { container, unmount } = render(<Game onHome={vi.fn()} />);
    type(target(container).slice(0, 2));
    expect(playClick).toHaveBeenCalledTimes(2);
    unmount();

    vi.mocked(playClick).mockClear();
    store({ sound: false });
    const muted = render(<Game onHome={vi.fn()} />);
    type(target(muted.container).slice(0, 2));
    expect(playClick).not.toHaveBeenCalled();
  });

  it("should save the text kind, amount and punctuation when they change", () => {
    store({ mode: "text" });
    window.history.replaceState(null, "", "/");
    render(<Game onHome={vi.fn()} />);
    openOptions();
    fireEvent.click(screen.getByRole("button", { name: "tiempo" }));
    fireEvent.click(screen.getByRole("button", { name: "60" }));
    fireEvent.click(screen.getByRole("button", { name: "puntuación" }));

    const saved = localStorage.getItem("mecanografia:v1") ?? "";
    expect(saved).toContain('"textKind":"time"');
    expect(saved).toContain('"amount":60');
    expect(saved).toContain('"punctuation":true');
  });

  it("should leave Space to a focused button and send letters to the text", () => {
    render(<Game onHome={vi.fn()} />);
    openOptions();
    const sound = screen.getByRole("button", { name: "silenciar" });
    sound.focus();
    fireEvent.keyDown(sound, { key: " ", code: "Space" });
    expect(document.activeElement).toBe(sound);

    fireEvent.keyDown(sound, { key: "f", code: "KeyF" });
    expect(document.activeElement).toBe(field());
  });

  it("should erase with the first Backspace when the focus was on a button", () => {
    const { container } = render(<Game onHome={vi.fn()} />);
    const text = target(container);
    type(text[0] === "f" ? "j" : "f");
    openOptions();
    const sound = screen.getByRole("button", { name: "silenciar" });
    sound.focus();

    fireEvent.keyDown(sound, { key: "Backspace", code: "Backspace" });
    expect(container.querySelector('[data-i="0"]')?.className).toContain(
      "text-sub",
    );
  });

  it("should keep the text and what was typed when the sound is toggled", () => {
    window.history.replaceState(null, "", "/?modo=texto");
    const { container } = render(<Game onHome={vi.fn()} />);
    const text = target(container);
    type(text.slice(0, 2));
    openOptions();
    fireEvent.click(screen.getByRole("button", { name: "silenciar" }));
    expect(target(container)).toBe(text);
    expect(container.querySelector('[data-i="1"]')?.className).not.toContain(
      "text-sub",
    );
  });

  it("should keep the focus on the text when an option is clicked with the mouse", () => {
    render(<Game onHome={vi.fn()} />);
    field().focus();
    openOptions();
    const sound = screen.getByRole("button", { name: "silenciar" });
    // A prevented mousedown is what stops the browser from moving the focus to the button.
    expect(fireEvent.mouseDown(sound)).toBe(false);
  });

  it("should tell how to go on when the text lost the focus", () => {
    render(<Game onHome={vi.fn()} />);
    field().focus();
    expect(screen.queryByText("escribí para seguir")).toBeNull();
    act(() => field().blur());
    expect(screen.getByText("escribí para seguir")).toBeTruthy();
    act(() => field().focus());
    expect(screen.queryByText("escribí para seguir")).toBeNull();
  });

  describe("keyboard guess", () => {
    const fakeKeyboard = (semicolon: string) =>
      Object.defineProperty(navigator, "keyboard", {
        configurable: true,
        value: {
          getLayoutMap: async () => new Map([["Semicolon", semicolon]]),
        },
      });
    afterEach(() => {
      Reflect.deleteProperty(navigator, "keyboard");
    });
    const pressed = () => {
      if (!screen.queryByRole("group", { name: "teclado" })) openOptions();
      return within(screen.getByRole("group", { name: "teclado" }))
        .getAllByRole("button")
        .find((b) => b.getAttribute("aria-pressed") === "true")?.textContent;
    };

    it("should pick and save the Spanish keyboard the browser reports when none was saved", async () => {
      fakeKeyboard("ñ");
      render(<Game onHome={vi.fn()} />);
      await waitFor(() => expect(pressed()).toBe("latam"));
      expect(localStorage.getItem("mecanografia:v1")).toContain(
        '"layout":"latam"',
      );
    });

    it("should keep the saved keyboard when the browser reports another one", async () => {
      store({ layout: "us" });
      fakeKeyboard("ñ");
      render(<Game onHome={vi.fn()} />);
      await act(async () => {});
      expect(pressed()).toBe("us");
    });
  });
});
