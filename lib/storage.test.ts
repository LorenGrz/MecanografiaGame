// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  applyUrl,
  DEFAULT_SETTINGS,
  load,
  opensGame,
  parseSettings,
  urlFor,
} from "./storage";

describe("storage", () => {
  it("should fall back to defaults when stored data is invalid", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(
      parseSettings({ lesson: 999, mode: "x", amount: 7, sound: "yes" }),
    ).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings({ textKind: "time", amount: 25 }).amount).toBe(30);
  });

  it("should open the lesson or the text mode when the URL asks for it", () => {
    expect(applyUrl(DEFAULT_SETTINGS, "?e=23")).toMatchObject({
      mode: "lessons",
      lesson: 22,
    });
    expect(applyUrl(DEFAULT_SETTINGS, "?e=77")).toBe(DEFAULT_SETTINGS);
    expect(applyUrl(DEFAULT_SETTINGS, "?modo=texto").mode).toBe("text");
    expect(urlFor({ ...DEFAULT_SETTINGS, lesson: 22 })).toBe("?e=23");
  });

  it("should open the game only when the URL names a valid lesson or the text mode", () => {
    expect(opensGame("?e=23")).toBe(true);
    expect(opensGame("?modo=texto")).toBe(true);
    expect(opensGame("")).toBe(false);
    expect(opensGame("?e=999")).toBe(false);
    expect(opensGame("?utm_source=x&fbclid=y")).toBe(false);
  });

  it("should keep the pasted text and the accents choice when they are valid", () => {
    const s = parseSettings({
      mode: "custom",
      customText: "hola",
      accents: false,
    });
    expect(s).toMatchObject({
      mode: "custom",
      customText: "hola",
      accents: false,
    });
  });

  it("should fall back to no text and accents on when the stored values are invalid", () => {
    expect(parseSettings({ customText: 3, accents: "no" })).toMatchObject({
      customText: "",
      accents: true,
    });
  });

  it("should tidy the stored pasted text but keep chars only some keyboards type", () => {
    expect(parseSettings({ customText: " ¿Qué\n  tal? " }).customText).toBe(
      "¿Qué tal?",
    );
  });

  it("should keep a valid keyboard and text source and default the rest", () => {
    expect(
      parseSettings({ layout: "latam", source: "sentences" }),
    ).toMatchObject({ layout: "latam", source: "sentences" });
    expect(parseSettings({ layout: "dvorak", source: 1 })).toMatchObject({
      layout: "us-intl",
      source: "words",
    });
  });

  it("should leave the custom mode when there is no text to play", () => {
    expect(parseSettings({ mode: "custom", customText: "" }).mode).toBe(
      DEFAULT_SETTINGS.mode,
    );
    const custom = {
      ...DEFAULT_SETTINGS,
      mode: "custom" as const,
      customText: "hola",
    };
    expect(urlFor(custom)).toBe("?modo=propio");
    expect(applyUrl(custom, "?modo=propio")).toEqual(custom);
    expect(opensGame("?modo=propio", custom)).toBe(true);
    expect(opensGame("?modo=propio")).toBe(false);
  });

  it("should say whether a keyboard was ever saved when loading", () => {
    localStorage.clear();
    expect(load().layoutSaved).toBe(false);
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({ settings: { lang: "en" } }),
    );
    expect(load().layoutSaved).toBe(false);
    localStorage.setItem(
      "mecanografia:v1",
      JSON.stringify({ settings: { layout: "es" } }),
    );
    expect(load().layoutSaved).toBe(true);
  });
});
