import { expect, test } from "vitest";
import { moderate } from "@/lib/moderation";

const blocked = (text: string) => {
  const result = moderate(text);
  return result.ok ? null : result.reason;
};

test.each([
  "Hello! I like your projects.",
  "Magandang gabi, gagawin ko rin ito bukas",
  "This class is a great assignment",
  "I passed the analysis exam in 2026",
  "Kumusta ka? Ang ganda ng portfolio mo",
])("lets through: %s", (text) => {
  expect(blocked(text)).toBeNull();
});

test.each([
  ["plain", "what the fuck"],
  ["Tagalog", "putangina mo"],
  ["letters swapped for symbols", "sh1t"],
  ["dots between letters", "f.u.c.k"],
  ["spaces between letters", "f u c k you"],
  ["stretched", "fuuuuuuck"],
  ["glued to another word", "whatthefuck"],
  ["accents", "fück"],
])("stops swearing: %s", (_, text) => {
  expect(blocked(text)).toBe("language");
});

test.each([
  ["a mobile number", "text me at 0917 123 4567"],
  ["a number with +63", "+63 917-123-4567"],
  ["an email", "write to someone@example.com"],
  ["an email in disguise", "someone (at) example (dot) com"],
])("stops contact details: %s", (_, text) => {
  expect(blocked(text)).toBe("contact");
});
