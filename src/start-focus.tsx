import { showHUD, getPreferenceValues, showToast, Toast } from "@raycast/api";
import { TimerPreferences } from "./types";
import { startTimer, getTimerState } from "./lib/timer";
import { setSlackStatus, enableDND } from "./lib/slack";
import { getSlackToken } from "./lib/oauth";
import { playTimerStart } from "./lib/sounds";

export default async function StartFocus() {
  const preferences = getPreferenceValues<TimerPreferences>();
  const duration = parseInt(preferences.focusDuration) || 25;

  try {
    const existingState = await getTimerState();
    const completedSessions = existingState?.completedSessions ?? 0;

    await startTimer("focus", duration, completedSessions);

    if (preferences.enableSounds) {
      await playTimerStart();
    }

    if (preferences.updateSlackStatus || preferences.enableSlackDND) {
      const token = await getSlackToken();

      if (token) {
        if (preferences.updateSlackStatus) {
          try {
            await setSlackStatus(
              token,
              preferences.statusText || "Focusing",
              preferences.statusEmoji || ":dart:",
              duration,
            );
          } catch (error) {
            console.error("Failed to set Slack status:", error);
          }
        }

        if (preferences.enableSlackDND) {
          try {
            await enableDND(token, duration);
          } catch (error) {
            console.error("Failed to enable Slack DND:", error);
          }
        }
      }
    }

    await showHUD(`Focus session started (${duration} min)`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to start focus session",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
