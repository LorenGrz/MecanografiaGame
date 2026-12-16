// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LessonGrid } from "./LessonGrid";

describe("LessonGrid", () => {
  afterEach(cleanup);

  it("should list the 76 lessons by part and mark done and current ones", () => {
    render(
      <LessonGrid
        current={2}
        best={{ 0: 40 }}
        layout="us-intl"
        onPick={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    expect(screen.getByRole("button", { name: "76" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "1, hecho" })).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "3" }).getAttribute("aria-current"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "2" }).getAttribute("aria-current"),
    ).toBeNull();
  });

  it("should report the picked lesson index when a lesson is clicked", () => {
    const onPick = vi.fn();
    render(
      <LessonGrid
        current={0}
        best={{}}
        layout="us-intl"
        onPick={onPick}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "59" }));
    expect(onPick).toHaveBeenCalledWith(58);
  });
});
