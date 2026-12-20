
## Project rules
- The app is the Expo phone app in `expo/`; there is no backend. Why: the user chose device-only storage.
- All app state (setup, lock, language, notes) lives in `expo/lib/app.tsx` (`useApp`); screens redirect from its `isSetUp` and `unlocked` flags. Why: one guard for every route.
- Rules with no React Native imports stay in `expo/lib/pin.ts` and `expo/lib/notes.ts`, tested with `bun test lib` from `expo/`. Why: they run without a device.
- The PIN and recovery answer are stored only as salted hashes, through `expo/lib/secure.ts`. Why: never keep them readable.
- Every visible string comes from `expo/lib/i18n.ts` via `t()`; a new string is added to all languages. Why: the type check then catches a missing translation.
