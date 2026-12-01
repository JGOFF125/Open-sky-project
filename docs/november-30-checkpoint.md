# November 30 technical checkpoint

Verification completed December 1, 2026 against the integrated website and Firebase project `open-sky-e15ed`.

This records the catch-up verification of the November 30 deliverables. It does not establish that a teammate submitted work before the November 30, 8 pm Calgary deadline. Contribution history and submission timing remain separate from technical acceptance.

## Outcome

The integrated deployed website, account-flow checks, journal privacy checks, and directory/map checks passed the checks below. No blocking application defect was found in these paths. The previous Firebase credential blocker is resolved, and production serves live launch data.

## Production API verification

Two disposable accounts were created through Firebase Authentication. Tests used fresh authenticated HTTP requests against `https://opensky-ruddy.vercel.app`.

| Check | Result |
| --- | --- |
| Live launch response | Live mode, populated schedule, update timestamp, no unavailable flag |
| Telescope directory | Seven source records including Chile and Mexico; bundled catalog fallback active |
| Anonymous journal and saved requests | Rejected with 401 and no-store responses |
| Journal entry and telescope bookmark creation | Persisted and readable by their owner |
| Duplicate bookmark | One record retained |
| Other account listing | Empty private collections |
| Other account GET, PATCH, DELETE for the owner's journal and bookmark IDs | All rejected with 404 |
| Attempted ownership injection and impossible observation date | Rejected with 400 |
| Journal editing and reference removal | Changes persisted on subsequent reads; creation timestamp preserved |
| Saved-item note editing | Private note persisted on subsequent reads |
| Fresh sign-in | Owner's existing journal and saved note remained available |
| Direct Firestore access with a signed-in user's token | Denied with 403, consistent with the backend-only rules |
| Owner deletion | Successful; subsequent item reads returned 404 |

All disposable records and both test accounts were removed. No real user's records were changed.

## Browser verification

- Registration and sign-in pages display useful errors for empty submissions.
- Switching between registration and sign-in preserves the intended `/journal` return path.
- The directory initially displays all seven source cards and ground telescope/launch markers.
- Selecting Chile and hiding launch sites leaves one matching source and one map pin.
- The Chile pin opens the correct location and telescope destination.
- Selecting Space-based with launches hidden leaves the space-telescope card and zero Earth pins.
- Combining incompatible access/location filters displays an empty state; Clear filters restores all seven sources.
- All 18 map tile image elements loaded in the inspected map view.
- At browser-zoom CSS widths of 454 and 340 pixels, the explorer had no horizontal page overflow. Navigation, filters, map, and resource content were inspected. These were responsive-layout checks in Chromium, not physical-phone or touch-device testing.

## Local checks

- ESLint, 40 unit tests, 13 Auth/Firestore emulator integration tests, production build, route/security smoke checks, and current-file credential scan pass.
- Emulator coverage includes client-SDK registration/sign-in/sign-out, journal ownership and CRUD, saved-item ownership, duplicate handling, invalid request bodies, telescope seeding/fallback, denied direct database access, and launch-cache concurrency/failure behavior.
- The journal relink integration check now inspects the actual entry returned by the list API and confirms the other account still cannot list it. The previous assertion merely matched an empty object.

## Remaining later work

The December 6 testing/polish pass still includes a complete signed-in browser feature tour, physical-phone/touch testing, and wider browser coverage. Production API checks and emulator client-SDK checks do not imply that every browser interaction was exercised.

The globe's smoother motion and sharper imagery remain deferred in `future-improvements.md`. This checkpoint does not complete the team recording, individual reflection, peer assessment, or D2L submission required for the December 13 final deadline.
