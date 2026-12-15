import { describe, expect, it } from "vitest";
import { generateLesson, LESSONS, PART_STARTS } from "./lessons";

describe("lessons", () => {
  it("should have 76 lessons in 8 parts when loaded", () => {
    expect(LESSONS).toHaveLength(76);
    expect(PART_STARTS).toHaveLength(8);
    expect(LESSONS[0]).toBe("fj");
    expect(LESSONS[22]).toBe("fghjrtuy");
  });

  it("should only use the lesson keys when generating text", () => {
    for (const keys of LESSONS) {
      const text = generateLesson(keys);
      const allowed = new Set([...keys, " "]);
      expect([...text].every((ch) => allowed.has(ch))).toBe(true);
      expect(text.length).toBeGreaterThanOrEqual(60);
      expect(text.length).toBeLessThanOrEqual(70);
      expect(text).not.toMatch(/^ | $| {2}/);
    }
  });
});
