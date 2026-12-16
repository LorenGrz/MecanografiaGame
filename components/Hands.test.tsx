// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Hands } from "./Hands";

const lit = (container: HTMLElement) =>
  [...container.querySelectorAll("[data-finger]")]
    .filter((f) => f.getAttribute("fill") === "var(--color-accent)")
    .map((f) => f.getAttribute("data-finger"));

describe("Hands", () => {
  afterEach(cleanup);

  it("should draw five fingers on each hand when no finger is active", () => {
    const { container } = render(<Hands active={[]} />);
    expect(container.querySelectorAll("[data-finger]")).toHaveLength(10);
  });

  it("should light only those fingers when some fingers press next", () => {
    const { container } = render(<Hands active={["L2", "R5"]} />);
    expect(lit(container)).toEqual(["L2", "R5"]);
  });

  it("should light both thumbs when the space is next", () => {
    const { container } = render(<Hands active={["T"]} />);
    expect(lit(container)).toEqual(["T", "T"]);
  });
});
