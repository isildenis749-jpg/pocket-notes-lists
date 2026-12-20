import { isValidAnswer, pinsMatch } from "./pin";

/** Welcome, language, licence agreement, PIN, recovery question. */
export const SETUP_STEPS = 5;
export const AGREEMENT_STEP = 2;
export const PIN_STEP = 3;
export const RECOVERY_STEP = 4;

/** Whether the setup wizard's button for a step can be pressed. */
export function canLeaveStep(
  step: number,
  state: { accepted: boolean; pin: string; repeat: string; answer: string },
): boolean {
  if (step === AGREEMENT_STEP) return state.accepted;
  if (step === PIN_STEP) return pinsMatch(state.pin, state.repeat);
  if (step === RECOVERY_STEP) return isValidAnswer(state.answer);
  return true;
}
