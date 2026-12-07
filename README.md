# Antigravity Accounts

A single Raycast command for switching Antigravity accounts and checking quota.

- One entry: **Antigravity Accounts**
- Backend: bundled agy-auth binary (MIT), no global install and no tray app
- Switching swaps the CLI credential plus the Antigravity Desktop profile, then restarts Desktop
- Quota comes from agy-auth usage; it needs Google reachability (set the Proxy preference when your system proxy is not detected)

## Layout

```
extension/
  assets/agy-auth/agy-auth.exe   bundled backend (win32-x64)
  src/accounts.tsx               the only command
  src/lib/agy.ts                 JSON bridge to agy-auth
  scripts/link-dev.js            keeps the Raycast dev folder linked here on locked-down machines
```
