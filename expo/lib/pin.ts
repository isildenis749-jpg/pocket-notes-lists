import { sha256 } from "./sha256";

export const PIN_MIN = 4;
export const PIN_MAX = 8;
const ROUNDS = 1000;

/** A salted hash; the PIN and the recovery answer are only ever stored like this. */
export type Secret = { salt: string; hash: string };

/** Keeps only the digits someone typed, up to the longest PIN allowed. */
export function cleanPin(input: string): string {
  return input.replace(/\D/g, "").slice(0, PIN_MAX);
}

/** A PIN is 4 to 8 digits. */
export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_MIN},${PIN_MAX}}$`).test(pin);
}

/** Both boxes hold the same valid PIN. */
export function pinsMatch(pin: string, repeat: string): boolean {
  return isValidPin(pin) && pin === repeat;
}

/** Recovery answers compare without regard to case or stray spaces. */
export function normalizeAnswer(answer: string): string {
  return answer.trim().replace(/\s+/g, " ").toLowerCase();
}

export function isValidAnswer(answer: string): boolean {
  return normalizeAnswer(answer).length >= 2;
}

function digest(value: string, salt: string): string {
  let out = sha256(`${salt}:${value}`);
  for (let i = 1; i < ROUNDS; i++) out = sha256(out + salt);
  return out;
}

export function makeSalt(): string {
  let salt = Date.now().toString(36);
  for (let i = 0; i < 4; i++) salt += Math.floor(Math.random() * 0xffffffff).toString(36);
  return salt;
}

export function makeSecret(value: string, salt: string = makeSalt()): Secret {
  return { salt, hash: digest(value, salt) };
}

export function checkPin(pin: string, stored: Secret): boolean {
  return digest(pin, stored.salt) === stored.hash;
}

export function makeAnswerSecret(answer: string, salt?: string): Secret {
  return makeSecret(normalizeAnswer(answer), salt);
}

export function checkAnswer(answer: string, stored: Secret): boolean {
  return digest(normalizeAnswer(answer), stored.salt) === stored.hash;
}
