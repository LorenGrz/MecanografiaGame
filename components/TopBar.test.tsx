// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/storage";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  afterEach(cleanup);

  it("should show the lesson button and no text options when in lessons mode", () => {
    render(
      <TopBar
        settings={DEFAULT_SETTINGS}
        onChange={vi.fn()}
        onOpenLessons={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: "ejercicio 1, elegir otro" }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: "tiempo" })).toBeNull();
  });

  it("should switch to the time amounts when the time option is chosen in text mode", () => {
    const onChange = vi.fn();
    render(
      <TopBar
        settings={{ ...DEFAULT_SETTINGS, mode: "text" }}
        onChange={onChange}
        onOpenLessons={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "tiempo" }));
    fireEvent.click(screen.getByRole("button", { name: "puntuación" }));
    expect(onChange).toHaveBeenCalledWith({ textKind: "time", amount: 30 });
    expect(onChange).toHaveBeenCalledWith({ punctuation: true });
    expect(
      screen.getByRole("button", { name: "25" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });
});
