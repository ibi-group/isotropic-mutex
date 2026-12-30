# isotropic-mutex Changelog

## 0.5.2 - 2026-12-29

### Fixed

**Disposing a mutex removes its abort listeners.** The listeners stayed attached to every signal that was given to `cancelAll`, so a signal that outlived the mutex kept it in memory.

**Long and calendar timeouts work.** A `timeout` over 24.8 days elapsed immediately, and a `Temporal.Duration` with weeks, months, or years threw a `RangeError`. The fix comes from `isotropic-timeout-cancel` `~0.1.2`.

### Changed

- Depends on `isotropic-cancel`, which keeps track of the abort listeners.
- Fixed the license link and four links to other sections in the README.
- Recommends `node ^26.15.1` / `npm ^11.21.3`.

### Internal

- The `lint` script includes `package.json`.

## 0.5.1 - 2026-08-23

### Changed

- Recommends `node ^26.7.0` / `npm ^11.19.0`.
- `repository` now uses npm's preferred object form with explicit `type` and `url` properties rather than the `github:` shorthand. This is package metadata only.

No runtime behavior changed in this release.

## 0.5.0 - 2026-07-15

### Breaking changes

**Rejection errors are now identified by `name`, not by message text.** Every rejection is an `isotropic-error` with a stable `name` and a `details` object that always carries the `mode` (`'exclusive'`, `'shared'`, `'upgradable'`, or `'upgraded'`) and the `resource`.

| `name` | When | Extra `details` |
| --- | --- | --- |
| `AbortError` | a `signal` aborted before the lock was granted | - |
| `CanceledError` | `cancel()` was called with no reason or signal | - |
| `DisposedError` | the mutex was disposed while the request was pending | - |
| `TimeoutError` | the `timeout` elapsed before the lock was granted | `duration` |
| `UpgradeError` | an invalid `upgrade`/`tryUpgrade`, or a pending upgrade whose upgradable lock was unlocked | - |

Previously these were distinguished by message strings such as `'Lock cancelled'`, `'Already unlocked'`, `'Already upgraded'`, and `'Upgrade already requested'`. Those messages are gone or reworded.

```javascript
// Before
if (error.message === 'Lock cancelled') { /* ... */ }

// After
if (error.name === 'CanceledError') { /* ... */ }
```

Note that the spelling also normalized: `'cancelled'` became `'canceled'` throughout.

**Dependencies changed.** `isotropic-later` was replaced by `isotropic-timeout-cancel`, which supplies the shared cancellation and timeout machinery.

#### Migration

1. Replace every message-based check with a `name`-based one, per the table above.
2. Rename any local handling of `'cancelled'` to `'canceled'`.
3. Existing `exclusive`, `shared`, and `upgradable` calls keep working. `{ resource, timeout }` is unchanged, and `signal` is new and optional.

### Added

**`AbortSignal` support.** `exclusive`, `shared`, and `upgradable` all accept a `signal` option, and `upgrade` does too. Aborting rejects the pending request with an `AbortError` whose `cause` is the abort reason.

**Non-blocking `try` variants**: `tryExclusive({ resource })`, `tryShared({ resource })`, `tryUpgradable({ resource })`, and `tryUpgrade()`. Each acquires the lock immediately if it is free, or reports failure without queueing.

**`Symbol.dispose` support, so locks can be scoped with `using`:**

```javascript
{
    using lock = await _Mutex.exclusive({
        resource: 'database'
    });

    await updateDatabase();
}
// The lock is released here.
```

Multiple locks declared in the same scope are released in reverse acquisition order, which is the correct order for nested locks. This is the recommended way to use the package now. It makes lock release exception-safe without a `try`/`finally`.

**`promise.cancel({ reason, signal })`** on the promise returned by each lock request, and **`mutex.cancelAll({ reason, signal })`** to reject every pending request at once.

**`Temporal.Duration` is accepted** wherever `timeout` takes a millisecond count.

### Changed

- `description` and `keywords` updated for npm discoverability.
- Recommends `node ^26.5.0` / `npm ^11.17.0`.

### Internal

- Test suite migrated from Mocha to the built-in `node --test` runner.
- The Babel toolchain and build scripts were removed.
- Source moved from `js/` to `lib/`.
- `isotropic-dev-dependencies` updated to `~0.4.0`.

## 0.4.0 - 2025-06-18

### Changed

Dependency bumps only. No source changes.

## 0.3.1 - 2025-04-10

### Changed

- A comprehensive README was added.
- `eslint` pinned at `~9.8.0` as a direct dev dependency.
- `isotropic-dev-dependencies` bumped to `~0.3.1`.

No runtime behavior changed in this release.

## 0.3.0 - 2024-07-30

### Breaking changes

**The package is now an ES module.** `"type": "module"` was added to `package.json`. CommonJS consumers can no longer `require('isotropic-mutex')`.

#### Migration

Switch to `import`:

```javascript
// Before
const _Mutex = require('isotropic-mutex');

// After
import _Mutex from 'isotropic-mutex';
```

### Changed

- ESLint moved to flat config.
- Coverage tooling switched from `nyc` to `c8`.
- `repository` given an explicit `github:` prefix.
- Recommends `node ^22.5.1` / `npm ^10.8.2`.

## 0.2.0 - 2021-02-22

### Changed

- The entire dev toolchain was replaced by a single `isotropic-dev-dependencies` dev dependency.
- Recommends `node ^14.15.5` / `npm ^7.5.4`.

No runtime behavior changed in this release.

## 0.1.0 - 2020-07-27

Initial release.

- Default export is a `Mutex` constructor providing in-process resource locking, keyed by an arbitrary `resource` value.
- Three lock modes: `exclusive` (no other holder), `shared` (any number of concurrent shared holders), and `upgradable` (one holder that may later request an exclusive upgrade, while shared holders continue).
- Each method returns a promise resolving to a lock object with a `mode` and an `unlock` function. Upgradable locks additionally expose `upgrade`.
- An optional `timeout` rejects a request that is not granted in time.
- Requests queue fairly and are granted as compatible locks are released.
- Depends on `isotropic-error`, `isotropic-later`, and `isotropic-make`.
- Recommends `node ^12.18.3` / `npm ^6.14.6`.
