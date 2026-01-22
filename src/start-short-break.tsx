import { showHUD, getPreferenceValues, showToast, Toast } from "@raycast/api";
import { TimerPreferences } from "./types";
import { startTimer, getTimerState } from "./lib/timer";
import { playBreakStart } from "./lib/sounds";

export default async function StartShortBreak() {
  const preferences = getPreferenceValues<TimerPreferences>();
  const duration = parseInt(preferences.shortBreakDuration) || 5;

  try {
    const existingState = await getTimerState();
    let completedSessions = existingState?.completedSessions ?? 0;

    if (existingState?.type === "focus") {
      completedSessions += 1;
    }

    await startTimer("shortBreak", duration, completedSessions);

    if (preferences.enableSounds) {
      await playBreakStart();
    }

    await showHUD(`Short break started (${duration} min)`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Failed to start short break",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
