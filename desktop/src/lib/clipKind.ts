import type { ClipEntryDto } from "./bridge";
import { englishT, type DesktopT } from "./messages";

/**
 * What a clipboard history item looks like it is, for its icon and colour in
 * the picker. A best guess from the text alone: it never changes what gets
 * pasted, so a wrong guess only costs a different icon.
 */
export type ClipKind = "image" | "color" | "link" | "email" | "code" | "text";

/** The kind's label on a row, e.g. "Link" (`clipboard.kinds`). */
export function clipKindLabel(kind: ClipKind, t: DesktopT = englishT): string {
  return t(`clipboard.kinds.${kind}`);
}

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
// A colour function and its arguments, e.g. rgb(), hsl(), oklch(), color().
const COLOR_FUNCTION = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*([^()]*?)\s*\)$/i;
// One channel: a number, percentage, angle, or `none`.
const COLOR_COMPONENT = /^(?:none|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|deg|grad|rad|turn)?)$/i;
// The colour space a color() names, e.g. srgb or display-p3.
const COLOR_SPACE = /^[a-z][a-z0-9-]*$/i;
const LINK = /^https?:\/\/[^\s]+$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
// A shell command, or text with the punctuation code is made of. Prose has
// commas and full stops, rarely braces, semicolons at line ends or `=>`.
const SHELL = /^(?:\$\s*)?(?:pnpm|npm|npx|yarn|git|cd|ls|cat|curl|brew|cargo|docker|kubectl|ssh|sudo|python3?|node)\s/;
const CODE_MARKS = /[{}]|;\s*$|=>|\(\)|^\s*(?:const|let|var|function|import|export|return|def|class|fn|pub|SELECT|select)\b|<\/?[a-z][\w-]*[\s>]/m;

export function clipKind(entry: Pick<ClipEntryDto, "text" | "image">): ClipKind {
  if (entry.image) return "image";
  const text = entry.text.trim();
  if (!text) return "text";
  if (!/\s/.test(text)) {
    if (HEX_COLOR.test(text)) return "color";
    if (LINK.test(text)) return "link";
    if (EMAIL.test(text)) return "email";
  }
  if (isCssColorFunction(text)) return "color";
  if (SHELL.test(text) || CODE_MARKS.test(text)) return "code";
  return "text";
}

// True when text is one CSS colour the window can paint. Covers the CSS Color 4
// forms (oklch, lab, lch, hwb, color(), an hsl with a deg hue) and rejects
// near-misses like rgb(1,2) or rgba(,,,) that would leave an empty swatch.
function isCssColorFunction(text: string): boolean {
  const match = COLOR_FUNCTION.exec(text);
  if (!match) return false;
  const fn = match[1].toLowerCase();
  const body = match[2];
  if (!body) return false;

  // Alpha can follow a slash; a second slash is not a colour.
  const [head, alpha, ...extra] = body.split("/");
  if (extra.length > 0) return false;
  const slashAlpha = alpha !== undefined;
  if (slashAlpha && !COLOR_COMPONENT.test(alpha.trim())) return false;

  // Commas or spaces separate the channels; an empty field is not a value.
  const fields = head.split(",").map((field) => field.trim());
  if (fields.some((field) => field === "")) return false;
  const tokens = fields.flatMap((field) => field.split(/\s+/)).filter(Boolean);

  if (fn === "color") {
    const [space, ...channels] = tokens;
    if (!space || !COLOR_SPACE.test(space)) return false;
    return channels.length >= 1 && channels.every((token) => COLOR_COMPONENT.test(token));
  }

  // The comma form puts alpha in a 4th channel; the slash form keeps 3.
  const expected = slashAlpha ? [3] : [3, 4];
  return expected.includes(tokens.length) && tokens.every((token) => COLOR_COMPONENT.test(token));
}

/** The CSS colour a "color" item names, or null when it is something else. */
export function clipSwatch(entry: Pick<ClipEntryDto, "text" | "image">): string | null {
  return clipKind(entry) === "color" ? entry.text.trim() : null;
}

/** The second line of a row: the host for a link, else its size. */
export function clipDetail(entry: Pick<ClipEntryDto, "text" | "image">, t: DesktopT = englishT): string {
  if (entry.image) return `${entry.image.width}×${entry.image.height}`;
  // A copied line often brings its line break, which does not start another line.
  const text = entry.text.replace(/\r?\n$/, "");
  if (clipKind(entry) === "link") {
    try {
      return new URL(text.trim()).hostname;
    } catch {
      // Fall through to the size.
    }
  }
  // Counts as strings, so a long item reads "1234 characters", not "1,234".
  const lines = text.split("\n").length;
  if (lines > 1) return t("clipboard.lines", { lines: String(lines) });
  const chars = [...text].length;
  return t("clipboard.characters", { count: chars, chars: String(chars) });
}

/** The first non-empty line, which is what a row shows. */
export function clipFirstLine(text: string): string {
  return text.split("\n").find((line) => line.trim()) ?? "";
}
