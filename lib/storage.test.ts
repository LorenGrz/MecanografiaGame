import { describe, expect, it } from "vitest";
import { createSession, finish, stats, typeChar } from "./engine";
import { applyUrl, DEFAULT_SETTINGS, parseSettings, urlFor } from "./storage";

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
});

describe("timed sessions", () => {
  it("should stop the clock where it stands when finished early", () => {
    const s = finish(typeChar(createSession("abcde"), "a", 0), 15000);
    expect(s.finishedAt).toBe(15000);
    expect(stats(s, 99999).seconds).toBe(15);
    expect(finish(s, 20000)).toBe(s);
  });
});
