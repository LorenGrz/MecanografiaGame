// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

vi.mock("@/lib/sound", () => ({ playClick: vi.fn() }));

const typingField = () => screen.queryByLabelText("escribí el texto");

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });
  afterEach(cleanup);

  it("should show the start screen when the link has no parameters", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "lecciones" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "texto" })).toBeTruthy();
    expect(typingField()).toBeNull();
  });

  it("should go straight to the game when the link names a lesson", () => {
    window.history.replaceState(null, "", "/?e=5");
    render(<App />);
    expect(typingField()).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "ejercicio 5, elegir otro" }),
    ).toBeTruthy();
  });

  it("should start the chosen mode when a choice is clicked", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "texto" }));
    expect(typingField()).toBeTruthy();
    expect(window.location.search).toBe("?modo=texto");
  });

  it("should offer to continue at the saved lesson when there is progress", () => {
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({ settings: { lesson: 22 } }),
    );
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /lecciones/ }));
    expect(
      screen.getByRole("button", { name: "ejercicio 23, elegir otro" }),
    ).toBeTruthy();
  });

  it("should show where to continue on the lessons choice when there is progress", () => {
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({ settings: { lesson: 22 } }),
    );
    render(<App />);
    expect(
      screen.getByRole("button", { name: "lecciones ejercicio 23" }),
    ).toBeTruthy();
  });

  it("should move between the choices when an arrow key is pressed", () => {
    render(<App />);
    const lessons = screen.getByRole("button", { name: "lecciones" });
    expect(document.activeElement).toBe(lessons);
    fireEvent.keyDown(lessons, { key: "ArrowRight" });
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "texto" }),
    );
  });

  it("should wrap to the first choice when moving right from the last one", () => {
    render(<App />);
    const mine = screen.getByRole("button", { name: "mi texto" });
    mine.focus();
    fireEvent.keyDown(mine, { key: "ArrowRight" });
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "lecciones" }),
    );
  });

  it("should open the paste box when mi texto is chosen with no text saved", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    expect(typingField()).toBeTruthy();
    expect(screen.getByRole("dialog", { name: "mi texto" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("pegá tu texto"));
    expect(window.location.search).toBe("?e=1");
  });

  it("should play the saved text when mi texto is chosen and there is one", () => {
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({ settings: { customText: "hola mundo" } }),
    );
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "mi texto" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(window.location.search).toBe("?modo=propio");
    expect(
      [...document.querySelectorAll("[data-i]")]
        .map((s) => s.textContent)
        .join(""),
    ).toBe("hola mundo");
  });

  it("should return to the start screen when the name is clicked in the game", () => {
    window.history.replaceState(null, "", "/?e=2");
    render(<App />);
    fireEvent.click(
      screen.getByRole("button", { name: "mecanografía, volver al inicio" }),
    );
    expect(typingField()).toBeNull();
    expect(window.location.search).toBe("");
    expect(screen.getByRole("button", { name: /lecciones/ })).toBeTruthy();
  });
});
