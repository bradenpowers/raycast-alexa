/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Home Assistant URL - The URL of your Home Assistant instance, for example http://homeassistant.local:8123 */
  "homeAssistantUrl": string,
  /** Long-Lived Access Token - Create this in your Home Assistant profile. It is stored as a password preference by Raycast. */
  "homeAssistantToken": string,
  /** Custom Actions (JSON) - Optional JSON array of webhook or Home Assistant service actions. See the README for examples. */
  "customActions"?: string,
  /** Discovery - Scripts and scenes are always shown. Enable this to also list automations. */
  "showAutomations": boolean
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `run-actions` command */
  export type RunActions = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `run-actions` command */
  export type RunActions = {}
}

