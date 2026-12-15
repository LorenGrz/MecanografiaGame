import { describe, expect, it } from "vitest";
import {
  applyUrl,
  DEFAULT_SETTINGS,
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
});
