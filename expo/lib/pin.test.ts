import { expect, test } from "bun:test";

import { checkAnswer, checkPin, cleanPin, isValidPin, makeAnswerSecret, makeSecret, pinsMatch } from "./pin";
import { sha256 } from "./sha256";

test("sha256 matches the published test vector", () => {
  expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("a PIN is 4 to 8 digits", () => {
  expect(isValidPin("1234")).toBe(true);
  expect(isValidPin("12345678")).toBe(true);
  expect(isValidPin("123")).toBe(false);
  expect(isValidPin("123456789")).toBe(false);
  expect(isValidPin("12a4")).toBe(false);
  expect(cleanPin("12 3-4x")).toBe("1234");
});

test("both PIN boxes must hold the same valid PIN", () => {
  expect(pinsMatch("2468", "2468")).toBe(true);
  expect(pinsMatch("2468", "2469")).toBe(false);
  expect(pinsMatch("12", "12")).toBe(false);
});

test("only the PIN that was set unlocks, and it is not stored as typed", () => {
  const stored = makeSecret("2468");
  expect(stored.hash).not.toContain("2468");
  expect(checkPin("2468", stored)).toBe(true);
  expect(checkPin("2469", stored)).toBe(false);
});

test("the recovery answer ignores case and stray spaces, and rejects a wrong answer", () => {
  const stored = makeAnswerSecret("Rex");
  expect(checkAnswer("  rex ", stored)).toBe(true);
  expect(checkAnswer("REX", stored)).toBe(true);
  expect(checkAnswer("Max", stored)).toBe(false);
});
