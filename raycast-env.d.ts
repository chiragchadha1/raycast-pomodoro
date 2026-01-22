/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** Focus Duration (minutes) - Duration of a focus session in minutes */
  "focusDuration": string,
  /** Short Break Duration (minutes) - Duration of a short break in minutes */
  "shortBreakDuration": string,
  /** Long Break Duration (minutes) - Duration of a long break in minutes */
  "longBreakDuration": string,
  /** Sessions Before Long Break - Number of focus sessions before a long break */
  "sessionsBeforeLongBreak": string,
  /** Slack Status Text - Status text shown on Slack during focus sessions */
  "statusText": string,
  /** Slack Status Emoji - Emoji shown on Slack during focus sessions */
  "statusEmoji": string,
  /** Sound Notifications - Play sounds when timer events occur */
  "enableSounds": boolean,
  /** Slack Status - Update your Slack status during focus sessions */
  "updateSlackStatus": boolean,
  /** Slack Do Not Disturb - Enable Slack DND/snooze during focus sessions */
  "enableSlackDND": boolean,
  /** Slack User Token - Your Slack User OAuth Token (starts with xoxp-). Get it from api.slack.com/apps */
  "slackToken"?: string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `menu-bar` command */
  export type MenuBar = ExtensionPreferences & {}
  /** Preferences accessible in the `start-focus` command */
  export type StartFocus = ExtensionPreferences & {}
  /** Preferences accessible in the `start-short-break` command */
  export type StartShortBreak = ExtensionPreferences & {}
  /** Preferences accessible in the `start-long-break` command */
  export type StartLongBreak = ExtensionPreferences & {}
  /** Preferences accessible in the `stop-timer` command */
  export type StopTimer = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `menu-bar` command */
  export type MenuBar = {}
  /** Arguments passed to the `start-focus` command */
  export type StartFocus = {}
  /** Arguments passed to the `start-short-break` command */
  export type StartShortBreak = {}
  /** Arguments passed to the `start-long-break` command */
  export type StartLongBreak = {}
  /** Arguments passed to the `stop-timer` command */
  export type StopTimer = {}
}

