# Antigravity Accounts

Switch between Google Antigravity accounts, sign in new ones, and check each account's quota — all from Raycast, without a terminal.

## Features

- **Switch account** — swaps the CLI credential and the Desktop profile, then restarts Antigravity with the new account.
- **Quota at a glance** — 5-hour and 7-day remaining quota per account, colour-coded, with reset countdowns.
- **Quota detail** — progress bars per model group, with exact reset times.
- **Add or sign in accounts** — snapshot the current Antigravity session, or run the Google OAuth flow inside Raycast and paste the authorization code.
- **Works offline for switching** — only quota needs network access.

## Commands

| Command | What it does |
|---|---|
| **Switch Account** | Lists saved accounts with quota, switches on ↵, shows quota detail on ⌘K. |

## Requirements

- Windows 10/11 with Raycast for Windows.
- Antigravity Desktop or the `antigravity-cli` installed.
- A working proxy if Google is not directly reachable from your network (set it in the extension preferences).

The bundled `agy-auth` binary handles account storage and switching. It is MIT-licensed and its source is available at [fikrilal/agy-auth](https://github.com/fikrilal/agy-auth).

## Setup

1. Install the extension.
2. If quota fails with `network`, open the extension preferences and set **Proxy** (e.g. `http://127.0.0.1:7890`). When empty, the Windows system proxy is detected.
3. Optional: set **agy-auth Path** or **antigravity-cli Path** if they are not auto-detected.

## How accounts are stored

Credentials are managed by `agy-auth` under `%APPDATA%\agy-auth`, encrypted with AES-256-GCM. The extension never reads or transmits tokens itself; it only renders the JSON that `agy-auth` returns.

## Development

```bash
cd extension
npm install
npm run dev
```

`npm run build` produces a minimal `dist/` used for publishing.

## Credits

- [agy-auth](https://github.com/fikrilal/agy-auth) — account storage, switching, and quota lookup.
- Icons: Raycast built-in icon set.
