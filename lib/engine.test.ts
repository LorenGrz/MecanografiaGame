import { describe, expect, it } from "vitest";
import {
  backspace,
  createSession,
  finish,
  isDone,
  stats,
  typeChar,
} from "./engine";

const typeAll = (target: string, text: string, start = 0) =>
  [...text].reduce(
    (s, ch, i) => typeChar(s, ch, start + i * 100),
    createSession(target),
  );

describe("engine", () => {
  it("should finish when the whole target is typed correctly", () => {
    const s = typeAll("fj fj", "fj fj");
    expect(isDone(s)).toBe(true);
    expect(s.errors).toBe(0);
    expect(s.finishedAt).toBe(400);
  });

  it("should keep a wrong char and need backspace when a key is mistyped", () => {
    let s = typeAll("fj", "fk");
    expect(s.typed).toBe("fk");
    expect(s.errors).toBe(1);
    expect(isDone(s)).toBe(false);

    s = typeChar(s, "x", 300); // full length: extra input is ignored
    expect(s.typed).toBe("fk");

    s = typeChar(backspace(s), "j", 400);
    expect(isDone(s)).toBe(true);
    expect(s.errors).toBe(1); // a corrected error still counts
  });

  it("should ignore input when finished and backspace when empty", () => {
    const empty = backspace(createSession("a"));
    expect(empty.typed).toBe("");
    const done = typeChar(empty, "a", 0);
    expect(typeChar(done, "a", 50)).toBe(done);
    expect(backspace(done)).toBe(done);
  });

  it("should compute wpm and accuracy when the session ends", () => {
    // 10 correct chars in 6 s = 2 words in 0.1 min = 20 wpm; 1 wrong of 11 keystrokes
    const target = "asdfasdfas";
    let s = typeAll(target, "asdfasdfaX");
    s = typeChar(backspace(s), "s", 6000);
    const r = stats(s, 6000);
    expect(r.wpm).toBe(20);
    expect(r.accuracy).toBe(91);
    expect(r.errors).toBe(1);
    expect(r.seconds).toBe(6);
  });

  it("should start the clock when the first key is typed", () => {
    const s = typeChar(createSession("ab"), "a", 5000);
    expect(s.startedAt).toBe(5000);
    expect(stats(createSession("ab"), 9000).wpm).toBe(0);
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
