import { showHUD, getPreferenceValues, showToast, Toast } from "@raycast/api";
import { TimerPreferences } from "./types";
import { stopTimer, getTimerState, getTimerTypeLabel } from "./lib/timer";
import { clearSlackStatus, disableDND } from "./lib/slack";
import { getSlackToken } from "./lib/oauth";

export default async function StopTimer() {
  const preferences = getPreferenceValues<TimerPreferences>();

  try {
    const currentState = await getTimerState();

    if (!currentState) {
      await showHUD("No timer running");
      return;
    }

    const timerType = getTimerTypeLabel(currentState.type);

    if (currentState.type === "focus") {
      const token = await getSlackToken();
      if (token) {
        if (preferences.updateSlackStatus) {
          try {
            await clearSlackStatus(token);
          } catch (error) {
            console.error("Failed to clear Slack status:", error);
          }
        }

        if (preferences.enableSlackDND) {
          try {
            await disableDND(token);
          } catch (error) {
            console.error("Failed to disable Slack DND:", error);
          }
        }
      }
    }

    await stopTimer();
    await showHUD(`${timerType} stopped`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to stop timer",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
