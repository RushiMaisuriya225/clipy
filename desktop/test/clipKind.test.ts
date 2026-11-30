import { describe, expect, it } from "vitest";
import { clipKind, clipSwatch } from "../src/lib/clipKind";

const text = (value: string) => ({ text: value });

describe("clipKind colour detection", () => {
  it("accepts hex and legacy rgb/hsl colours", () => {
    expect(clipKind(text("#ff8800"))).toBe("color");
    expect(clipKind(text("rgb(37, 99, 235)"))).toBe("color");
    expect(clipKind(text("rgba(0, 0, 0, 0.5)"))).toBe("color");
    expect(clipKind(text("hsl(120, 50%, 50%)"))).toBe("color");
  });

  it("accepts the CSS Color 4 forms devtools and design tools emit", () => {
    expect(clipKind(text("hsl(120deg 50% 50%)"))).toBe("color");
    expect(clipKind(text("oklch(0.637 0.237 25.331)"))).toBe("color");
    expect(clipKind(text("lab(52.2% 40.1 59.6)"))).toBe("color");
    expect(clipKind(text("lch(52.2% 72.2 56.1)"))).toBe("color");
    expect(clipKind(text("hwb(194 0% 0%)"))).toBe("color");
    expect(clipKind(text("color(display-p3 1 0.5 0)"))).toBe("color");
    expect(clipKind(text("rgb(37 99 235 / 0.5)"))).toBe("color");
  });

  it("rejects text that only looks like a colour", () => {
    expect(clipKind(text("rgb(1,2)"))).toBe("text");
    expect(clipKind(text("rgba(,,,)"))).toBe("text");
    for (const notColour of ["rgb()", "color(1 2 3)", "oklch(0.6 0.2 25 / 0.5 / 1)", "hsl(120deg 50%)"]) {
      expect(clipKind(text(notColour))).not.toBe("color");
    }
  });

  it("only offers a swatch for a paintable colour", () => {
    expect(clipSwatch(text("oklch(0.637 0.237 25.331)"))).toBe("oklch(0.637 0.237 25.331)");
    expect(clipSwatch(text("rgb(1,2)"))).toBeNull();
  });
});
