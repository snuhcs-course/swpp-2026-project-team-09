# 69: the mock build starts logged in only where there is a window, so the web export no longer fails

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built; waits for review)
Blocked by: None.

Native files: none. Releases: an app OTA update only; it unblocks the app's publish.

## What happens now

Release 26.11.29-12's app publish failed (run 46234575782, step "Publish the bundle"). `eas update --platform all` also renders the web statically in Node.

- There `asksMainServer()` is false and NODE_ENV is production, so `MOCK_BOOKINGS` in `mobile/src/library/library.ts` (#801) is true.
- Its module-level `void markLibraryLoggedIn()` calls `AsyncStorage.setItem`, which throws `ReferenceError: window is not defined` inside a promise.
- The unhandled rejection ends the export.

## What to build

The mock build marks the library logged in at load only where a window exists, and a failure of the storage is caught there.

## Checked: module-level work that runs at load

| Place                                                    | Was                                        | Now                                |
| -------------------------------------------------------- | ------------------------------------------ | ---------------------------------- |
| `library/library.ts`: the mock build starts logged in    | storage at load, rejection left unhandled  | only with a window; failure caught |
| `app/_layout.tsx`: `startTelemetry()`                    | reads the phone's choice; `.catch` already | unchanged                          |
| `app/_layout.tsx`: `SplashScreen.preventAutoHideAsync()` | expo-splash-screen's own web no-op         | unchanged                          |
| Every other `AsyncStorage` / `SecureStore` use           | inside functions, not at load              | unchanged                          |

## Acceptance

- [ ] Loading the module as the mock build with no window touches no storage and leaves no rejection unhandled; with a window, it marks once and a storage failure stays handled (unit test, failing before).

## Comments
