import { describe, expect, it } from "vitest";
import { formatHotkey, hotkeyKeycaps } from "../src/lib/hotkey";

describe("hotkey labels", () => {
  it("shows the keycap for punctuation keys, not the code name", () => {
    expect(formatHotkey("Meta+Shift+BracketLeft", false)).toBe("⌘⇧[");
    expect(formatHotkey("Meta+Shift+BracketLeft", true)).toBe("Win+Shift+[");
    expect(formatHotkey("Control+Slash", false)).toBe("⌃/");
    expect(formatHotkey("Control+Period", true)).toBe("Ctrl+.");
  });

  it("keeps mapping letters, digits and arrows", () => {
    expect(hotkeyKeycaps("Meta+Shift+KeyR", false)).toEqual(["⌘", "⇧", "R"]);
    expect(hotkeyKeycaps("Meta+Digit2", false)).toEqual(["⌘", "2"]);
    expect(hotkeyKeycaps("Alt+ArrowUp", false)).toEqual(["⌥", "↑"]);
  });
});
