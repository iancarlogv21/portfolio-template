import { beforeEach, describe, expect, test, vi } from "vitest";
import { OWNER_COOKIE, isOwnerRequest, isReservedIdentity, keyMatches, ownerToken, presencePass, presencePassValid } from "@/lib/chat-owner";
import { OWNER_NAME, OWNER_SEED, claimsOwner, randomNickname, randomSeed, uniqueAvatarIndexes } from "@/lib/community";
import { moderate } from "@/lib/moderation";

const KEY = "a-long-sample-owner-key";
const withCookie = (value: string) =>
  new Request("https://example.com/", { headers: { cookie: `theme=dark; ${OWNER_COOKIE}=${value}` } });

describe("owner sign-in", () => {
  beforeEach(() => vi.stubEnv("CHAT_OWNER_KEY", KEY));

  test("only the right key is accepted", () => {
    expect(keyMatches(KEY)).toBe(true);
    expect(keyMatches(`${KEY}x`)).toBe(false);
    expect(keyMatches("")).toBe(false);
    expect(keyMatches(null)).toBe(false);
  });

  test("is off without a key, or with a short one", () => {
    for (const key of ["", "short"]) {
      vi.stubEnv("CHAT_OWNER_KEY", key);
      expect(ownerToken()).toBeNull();
      expect(keyMatches(key)).toBe(false);
      expect(isOwnerRequest(withCookie("null"))).toBe(false);
    }
  });

  test("the cookie holds a hash, never the key", () => {
    expect(ownerToken()).toMatch(/^[0-9a-f]{64}$/);
    expect(isOwnerRequest(withCookie(ownerToken()!))).toBe(true);
    expect(isOwnerRequest(withCookie(KEY))).toBe(false);
    expect(isOwnerRequest(new Request("https://example.com/"))).toBe(false);
  });

  test("a presence pass works only for its own connection and time", () => {
    const pass = presencePass("connection1", 1000)!;
    expect(presencePassValid("connection1", 1000, pass)).toBe(true);
    expect(presencePassValid("connection2", 1000, pass)).toBe(false);
    expect(presencePassValid("connection1", 2000, pass)).toBe(false);
    expect(presencePassValid("connection1", 1000, "")).toBe(false);
  });
});

describe("visitors", () => {
  test("can't use the owner's name or photo", () => {
    expect(isReservedIdentity(` ${OWNER_NAME.toUpperCase()} `, "abc")).toBe(true);
    expect(isReservedIdentity("Visitor", OWNER_SEED)).toBe(true);
    expect(claimsOwner("abc", OWNER_NAME)).toBe(true);
    expect(isReservedIdentity("Visitor", "abc")).toBe(false);
    expect(claimsOwner("abc", "Visitor")).toBe(false);
  });

  test("get a nickname the chat accepts", () => {
    for (let i = 0; i < 200; i++) {
      const name = randomNickname();
      expect(moderate(name).ok, name).toBe(true);
    }
  });

  test("all look different", () => {
    const seeds = Array.from({ length: 60 }, randomSeed);
    const looks = uniqueAvatarIndexes(seeds);
    expect(new Set(seeds.map((s) => looks.get(s))).size).toBe(new Set(seeds).size);
  });
});
