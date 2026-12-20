import { expect, test } from "bun:test";

import { AGREEMENT_STEP, canLeaveStep } from "./setup";

const blank = { accepted: false, pin: "", repeat: "", answer: "" };

test("setup cannot continue past the licence agreement until its box is ticked", () => {
  expect(canLeaveStep(AGREEMENT_STEP, blank)).toBe(false);
  expect(canLeaveStep(AGREEMENT_STEP, { ...blank, accepted: true })).toBe(true);
});

test("the welcome and language steps need nothing", () => {
  expect(canLeaveStep(0, blank)).toBe(true);
  expect(canLeaveStep(1, blank)).toBe(true);
});
