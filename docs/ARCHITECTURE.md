# Architecture

## Runtime layers

`src/app` contains Expo Router routes only. Feature code lives in `src/features` and is grouped by domain. Reusable presentation belongs in `src/components`; infrastructure belongs in `src/services`, `src/store`, `src/theme`, and `src/i18n`.

## State strategy

Zustand owns local cross-screen UI state such as cart and preferences. TanStack Query owns server-like and mock-async state, caching, loading, retries, and invalidation. React Hook Form with Zod owns form state and validation.

## Mock service boundary

Every data domain exposes an interface and implementation. UI components import hooks or service interfaces, never fixtures. Mock implementations add realistic delays and controllable errors. Production implementations can replace mocks without UI changes by changing the exported adapter in `src/services`.

## Internationalization

All user-facing strings enter i18next resources. Current locale files live in `src/i18n/locales`. Theme and primitives use direction-neutral layout APIs plus `I18nManager` integration at the app composition layer.

## Storage

MMKV or AsyncStorage access is centralized behind a typed storage utility. Secrets must never be stored or committed.
