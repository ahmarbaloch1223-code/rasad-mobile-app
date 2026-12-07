# Rasad

Rasad is a React Native mobile ordering application for Pakistani kiryana stores and small retailers. It includes catalog discovery, repeat ordering, cart and checkout flows, order tracking, wallet/credit information, and account management.

## Tech stack

- Expo SDK 58 with Expo Router
- React Native 0.88 and TypeScript strict mode
- Zustand and TanStack Query
- React Hook Form and Zod
- i18next and react-i18next
- Reanimated and Gesture Handler
- FlashList
- Jest and React Native Testing Library

## Prerequisites

- Node.js 20+
- npm 10+
- Xcode for iOS or Android Studio for Android
- Expo Go only supports included native modules; this project may require a development build

## Setup

```bash
npm install
cp .env.example .env
npm run start
```

Set `EXPO_PUBLIC_API_URL` in `.env` to the backend API base URL (for example,
`http://localhost:4000/api/v1`). On a physical device or Android emulator,
replace `localhost` with a host address reachable from the device, such as your
computer's LAN IP or the emulator's host gateway.

Use `npm run ios`, `npm run android`, or `npm run web` for platform launchers.

## Scripts

- `npm run start` — start Expo
- `npm run android` — start Android target
- `npm run ios` — start iOS target
- `npm run web` — start web target
- `npm run lint` — lint project
- `npm run lint:fix` — lint and repair
- `npm run typecheck` — strict TypeScript check
- `npm run format` — format source files
- `npm test` — run Jest tests

## Android release APK

The Android project is generated from `app.json` and the local release-signing config plugin:

```bash
npx expo prebuild --platform android --no-install
cd android
./gradlew assembleRelease
```

The signed APK is written to `android/app/build/outputs/apk/release/app-release.apk`. Release signing reads `RASAD_RELEASE_STORE_FILE`, `RASAD_RELEASE_STORE_PASSWORD`, `RASAD_RELEASE_KEY_ALIAS`, and `RASAD_RELEASE_KEY_PASSWORD` from the user's Gradle properties file (`~/.gradle/gradle.properties`); never put keystore passwords in project files or source control. Keep the keystore and its passwords backed up securely because updates to an installed app must use the same signing key.

## Folder structure

```text
app/                    Compatibility entry area
src/app/                Expo Router routes and layouts
src/components/ui/      Reusable primitives
src/components/common/  Composed reusable components
src/features/           Domain modules, services, stores, and screens
src/hooks/              Shared hooks
src/services/           API contracts and mock/live adapters
src/store/              Global Zustand stores
src/theme/              Tokens and theme providers
src/i18n/               i18next setup and locales
src/mocks/              Local fixtures
src/assets/             Fonts, images, icons, and motion assets
docs/                   Architecture and design documentation
__tests__/              Jest setup and tests
```

## Conventions

- Components use PascalCase; hooks and utilities use camelCase.
- Components should remain below roughly 250 lines and have one responsibility.
- Avoid `any`, magic strings, and fixed-width screen containers.
- Add accessibility labels and 44dp-or-larger touch targets.
- Keep route files thin and place domain implementation under `src/features`.

## Adding a feature or screen

1. Add domain types and a service interface under `src/features/<domain>` or `src/services`.
2. Add Query hooks or Zustand state for the feature.
3. Build reusable UI under `src/components` and feature components under the domain.
4. Add a thin Expo Router route under `src/app`.
5. Add i18n keys and tests.

## Swapping mock services

Customer OTP/profile auth, catalog browsing, active home banners, promotion discovery and checkout application, cart, COD checkout/order placement, order history/detail, order tracking timeline, cancellation, reorder, notification inbox/read actions, support tickets, wallet/credit read views, and saved address management currently use the backend API. Promo discounts are calculated server-side against eligible item subtotal before tax; free delivery removes the delivery fee. Wallet top-ups and credit repayments are not exposed because live payment settlement is not configured, and notification delivery itself is not configured. UI modules should not import fixture files or perform direct HTTP calls.

## Troubleshooting

- Run `npx expo install --fix` when native dependency versions drift.
- Run `npx expo-doctor` to diagnose SDK compatibility.
- Clear Metro cache with `npx expo start --clear`.
- If native modules appear missing, use `npx expo run:android` or `npx expo run:ios` to create a development build.
