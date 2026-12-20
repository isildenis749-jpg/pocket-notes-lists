# Notes and lists app for iPhone and Android

A private notes and lists app in the style of Google Keep. Everything is kept only on the phone: no account, works offline.

## First start: setup wizard

Shown only the first time the app is opened. A progress indicator shows the current step, and a Back button is available from step 2 onward.

1. Welcome: app name, a short introduction, and a Next button.
2. Language: a selector with English (UK), English (USA), Hungarian, Romanian, Chinese, Japanese, Russian and Spanish, and a Next button. The whole app switches to the chosen language right away, including the remaining wizard steps.
3. PIN: a text box for a numeric PIN (4 to 8 digits), a second box to confirm it, and a Next button. Next stays disabled until both match.
4. Recovery question: a selector with a list of questions (for example "What was the name of your first pet?"), a text box for the answer, and a Next button that finishes the wizard.

After step 4 the app opens the notes manager directly.

## Login

Shown every time the app is opened after setup, and when it returns from the background.

- A text box for the PIN and an Unlock button.
- A wrong PIN shows an error message and clears the box.
- An "I forgot my PIN" button opens recovery.

## PIN recovery

1. Shows the recovery question chosen in the wizard and a text box for the answer.
2. If the answer is correct, the user sets and confirms a new PIN.
3. The app then opens the notes manager. Notes are kept.

## Notes manager

- Notes and lists shown as cards in a two-column grid, favourites first.
- An "add" button at the bottom opens a choice: new note or new list.
- Each card has an options menu with Clone, Mark as favourite (or Remove from favourites), and Delete. Delete asks for confirmation.
- Tapping a card opens it for editing.
- An empty state with a hint when there are no notes yet.

## Note and list editor

- Note: title and free text.
- List: title and items with checkboxes; items can be added, ticked and removed.
- Changes are saved automatically.

## Build order

1. Create the phone app and its visual style.
2. Translations for the eight languages and the language switch.
3. Setup wizard (4 steps) and saving its results.
4. Login screen and PIN recovery.
5. Notes manager with the card options and the add button.
6. Note editor and list editor.
7. Check the full flow in the preview: first start, lock, recovery, creating, cloning, favouriting and deleting.

## Technical details

- Expo app (React Native, TypeScript) with Expo Router; route groups for wizard, login/recovery and notes, guarded by a setup-complete flag and an unlocked flag held in memory.
- PIN and recovery answer are stored only as salted hashes (expo-crypto) in expo-secure-store; the recovery answer is trimmed and lower-cased before hashing. The question id and language code are stored alongside.
- Notes are stored on the device with AsyncStorage as a single versioned JSON collection: id, type (note or list), title, body or items, favourite, createdAt, updatedAt.
- Translations with i18next and react-i18next; locale codes en-GB, en-US, hu, ro, zh, ja, ru, es.
- Unit tests for the rules: PIN validation and matching, recovery answer check, clone creating an independent copy, favourites sorted first.
- No Lovable Cloud, no sign-in.

## Optional ideas

- Unlock with fingerprint or face.
- Note colours and search.
- Change PIN and language from a settings screen.
