# Dindevora

A calm, local-first personal finance app built with Expo and React Native.

## Features

- Record income and expenses with a free-text activity — no fixed categories.
- Quick activity suggestions based on what you have typed before.
- One monthly spending budget with a progress indicator.
- Monthly statistics grouped by activity.
- Browse history per month with totals for income, spending, and net.
- Export a full JSON backup (transactions + budget) or a CSV for spreadsheets,
  and restore a JSON backup from the Settings screen.
- Swipe a transaction to delete it; tap it to edit.
- All data is saved locally on the device with AsyncStorage, so history survives
  closing and reopening the app.

## Run

```bash
npm install
npx expo start
```

Open the QR code with Expo Go, or press `a` / `i` / `w` for Android, iOS, or web.

```bash
npx expo lint   # lint
npx tsc --noEmit  # typecheck
```

## How data is stored

Transactions and the monthly budget are saved automatically to the device:

- `dindevora.transactions.v2`
- `dindevora.budget.v2`

Older data from the category-based version is migrated automatically the first
time the app opens. Uninstalling the app removes local data unless the device
has an app-data backup enabled. There is no account or cloud sync; the app is
designed to work offline per installation.

Open **Pengaturan** from the gear icon on the home screen to:

- export a JSON backup that can be imported back later,
- export transactions as CSV for Excel or Google Sheets,
- restore a JSON backup (this replaces the current data on the device).

Importing only accepts the JSON backup; CSV is intended for spreadsheet use.
On Android and iOS the file is saved through the system share sheet, while on
web it downloads directly.

## Stack

- Expo SDK 58 + Expo Router
- React Native 0.88 + TypeScript
- React Native Reanimated, Gesture Handler, SVG
- AsyncStorage for persistence
