# RusLearner

RusLearner is an iOS-first Russian learning app prototype built with Expo and React Native. The first version is fully offline and focuses on a smooth daily learning flow for Chinese-speaking learners.

## Features

- Today-first learning dashboard with streak, daily progress, and lesson queue.
- Interactive practice cards for listening, meaning, spelling, and grammar.
- Cyrillic alphabet drill with confusing-letter notes.
- Topic vocabulary library with mastery indicators.
- Progress view that highlights weak spots and next reviews.
- Russian text-to-speech playback through `expo-speech`.
- Subtle iOS-style motion and haptic feedback.

## Run

```bash
npm install
npm run start
```

Then scan the Expo QR code with Expo Go on iPhone, or run:

```bash
npm run ios
```

## Notes

This repo currently ships seed learning content locally in `src/data/lessons.ts`. A later version can add login, cloud sync, recorded native audio, and pronunciation scoring.
