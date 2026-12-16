// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/storage";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  afterEach(cleanup);

  it("should show the lesson button and no text options when in lessons mode", () => {
    render(
      <TopBar
        settings={DEFAULT_SETTINGS}
        onChange={vi.fn()}
        onOpenLessons={vi.fn()}
        onOpenText={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "ejercicio 1, elegir otro" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "tiempo" })).toBeNull();
  });

  it("should report the new text options when they are chosen", () => {
    const onChange = vi.fn();
    render(
      <TopBar
        settings={{ ...DEFAULT_SETTINGS, mode: "text" }}
        onChange={onChange}
        onOpenLessons={vi.fn()}
        onOpenText={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "tiempo" }));
    fireEvent.click(screen.getByRole("button", { name: "puntuación" }));
    expect(onChange).toHaveBeenCalledWith({ textKind: "time", amount: 30 });
    expect(onChange).toHaveBeenCalledWith({ punctuation: true });
  });

  it("should show the time amounts when the settings are timed", () => {
    render(
      <TopBar
        settings={{
          ...DEFAULT_SETTINGS,
          mode: "text",
          textKind: "time",
          amount: 60,
        }}
        onChange={vi.fn()}
        onOpenLessons={vi.fn()}
        onOpenText={vi.fn()}
        onHome={vi.fn()}
      />,
    );
    for (const n of ["15", "30", "60"])
      expect(screen.getByRole("button", { name: n })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "25" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "60" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  const bar = (settings: Settings, onChange = vi.fn()) =>
    render(
      <TopBar
        settings={settings}
        onChange={onChange}
        onOpenLessons={vi.fn()}
        onOpenText={vi.fn()}
        onHome={vi.fn()}
      />,
    );

  it("should report accents off when the toggle is clicked in Spanish text", () => {
    const onChange = vi.fn();
    bar({ ...DEFAULT_SETTINGS, mode: "text" }, onChange);
    fireEvent.click(screen.getByRole("button", { name: "acentos y ñ" }));
    expect(onChange).toHaveBeenCalledWith({ accents: false });
  });

  it("should hide the accents toggle when the text is English", () => {
    bar({ ...DEFAULT_SETTINGS, mode: "text", lang: "en" });
    expect(screen.queryByRole("button", { name: "acentos y ñ" })).toBeNull();
  });

  it("should show the accents toggle and no time options when the text is pasted", () => {
    bar({ ...DEFAULT_SETTINGS, mode: "custom", customText: "hola" });
    expect(screen.getByRole("button", { name: "acentos y ñ" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "tiempo" })).toBeNull();
  });

  it("should open the paste box when cambiar texto is clicked", () => {
    const onOpenText = vi.fn();
    render(
      <TopBar
        settings={{ ...DEFAULT_SETTINGS, mode: "custom", customText: "hola" }}
        onChange={vi.fn()}
        onOpenLessons={vi.fn()}
        onOpenText={onOpenText}
        onHome={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "cambiar texto" }));
    expect(onOpenText).toHaveBeenCalled();
  });

  it("should ask for a text when the custom mode has none yet", () => {
    const onChange = vi.fn();
    const onOpenText = vi.fn();
    render(
      <TopBar
        settings={DEFAULT_SETTINGS}
        onChange={onChange}
        onOpenLessons={vi.fn()}
        onOpenText={onOpenText}
        onHome={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    expect(onOpenText).toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("should report the keyboard picked when a layout is clicked", () => {
    const onChange = vi.fn();
    bar(DEFAULT_SETTINGS, onChange);
    const group = screen.getByRole("group", { name: "teclado" });
    fireEvent.click(within(group).getByRole("button", { name: "latam" }));
    expect(onChange).toHaveBeenCalledWith({ layout: "latam" });
  });

  it("should switch to sentences and hide the punctuation toggle when sentences are on", () => {
    const onChange = vi.fn();
    const text = { ...DEFAULT_SETTINGS, mode: "text" as const };
    bar(text, onChange);
    fireEvent.click(screen.getByRole("button", { name: "frases" }));
    expect(onChange).toHaveBeenCalledWith({ source: "sentences" });
    expect(screen.getByRole("button", { name: "puntuación" })).toBeTruthy();
    cleanup();
    bar({ ...text, source: "sentences" });
    expect(screen.queryByRole("button", { name: "puntuación" })).toBeNull();
  });

  it("should hide the accents toggle when the keyboard is plain US", () => {
    bar({ ...DEFAULT_SETTINGS, mode: "text", layout: "us" });
    expect(screen.queryByRole("button", { name: "acentos y ñ" })).toBeNull();
  });
});
