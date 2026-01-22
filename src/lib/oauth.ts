import { getPreferenceValues } from "@raycast/api";
import { TimerPreferences } from "../types";

export async function getSlackToken(): Promise<string | null> {
  const preferences = getPreferenceValues<TimerPreferences>();
  const token = preferences.slackToken?.trim();

  if (token && token.startsWith("xoxp-")) {
    return token;
  }

  return null;
}

export async function isSlackConnected(): Promise<boolean> {
  const token = await getSlackToken();
  return token !== null;
}
