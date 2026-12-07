/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** agy-auth Path - Optional. Path to agy-auth.exe. Leave empty to use the bundled binary. */
  "agyAuthPath": string,
  /** Proxy - Optional. HTTP proxy for quota requests. Detected from Windows settings when empty. */
  "proxyUrl": string,
  /** antigravity-cli Path - Optional. Path to antigravity-cli.exe used to discover the OAuth client. Auto-detected when empty. */
  "agyPath": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `accounts` command */
  export type Accounts = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `accounts` command */
  export type Accounts = {}
}

