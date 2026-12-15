// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Results } from "./Results";

const stats = { wpm: 40, accuracy: 97, errors: 2, seconds: 14 };
const show = (best: number | undefined) =>
  render(
    <Results stats={stats} best={best} onNext={vi.fn()} onRepeat={vi.fn()} />,
  );

describe("Results", () => {
  afterEach(cleanup);

  it("should announce a new record only when the previous best is beaten", () => {
    show(39);
    expect(screen.getByText("nuevo récord")).toBeTruthy();
  });

  it("should show the standing record when the run ties or loses", () => {
    show(40);
    expect(screen.getByText("récord 40 ppm")).toBeTruthy();
    expect(screen.queryByText("nuevo récord")).toBeNull();
  });

  it("should pair each metric with its value and hide the record line on a first run", () => {
    show(undefined);
    expect(screen.getByText("precisión").nextElementSibling?.textContent).toBe(
      "97%",
    );
    expect(screen.getByText("errores").nextElementSibling?.textContent).toBe(
      "2",
    );
    expect(screen.queryByText(/récord/)).toBeNull();
  });
});
