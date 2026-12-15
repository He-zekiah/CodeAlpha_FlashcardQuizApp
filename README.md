# CodeAlpha_FlashcardQuizApp

Flashcard Quiz mobile app built with React Native (Expo) for the CodeAlpha App Development Internship, Task 1. Developed with AI assistance (code generation and debugging).

## Features
- Question on the front, answer revealed with a "Show Answer" button
- Next / Previous navigation
- Add, edit and delete flashcards
- Cards saved on-device with AsyncStorage (persist after closing the app)
- Clean, minimal UI

## Run it
1. Install Node.js, then run `npm install`
2. Run `npx expo start`
3. Scan the QR code with the Expo Go app (Android/iOS), or press `a` for an Android emulator

## Build an APK
`npx eas build -p android --profile preview`
