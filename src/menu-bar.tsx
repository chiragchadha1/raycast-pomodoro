import {
  MenuBarExtra,
  openExtensionPreferences,
  launchCommand,
  LaunchType,
  getPreferenceValues,
  Icon,
  showHUD,
} from "@raycast/api";
import { usePromise } from "@raycast/utils";
import { TimerPreferences } from "./types";
import {
  getTimerState,
  getRemainingTime,
  formatTime,
  formatTimeMinutesOnly,
  getTimerTypeLabel,
  isTimerExpired,
  clearTimerState,
} from "./lib/timer";
import { playTimerComplete } from "./lib/sounds";
import { clearSlackStatus, disableDND } from "./lib/slack";
import { getSlackToken } from "./lib/oauth";

export default function MenuBarTimer() {
  const preferences = getPreferenceValues<TimerPreferences>();

  const {
    data: timerState,
    isLoading: isLoadingTimer,
    revalidate: revalidateTimer,
  } = usePromise(async () => {
    const state = await getTimerState();

    if (state && isTimerExpired(state)) {
      if (preferences.enableSounds) {
        await playTimerComplete();
      }

      const timerType = state.type;

      if (timerType === "focus") {
        const token = await getSlackToken();
        if (token) {
          if (preferences.updateSlackStatus) {
            await clearSlackStatus(token);
          }
          if (preferences.enableSlackDND) {
            await disableDND(token);
          }
        }
      }

      await clearTimerState();

      const message =
        timerType === "focus"
          ? "Focus session complete! Time for a break."
          : "Break complete! Ready to focus?";
      await showHUD(message);

      return null;
    }

    return state;
  });

  const { data: isSlackConnected, isLoading: isLoadingSlack } = usePromise(
    async () => {
      const token = await getSlackToken();
      return token !== null;
    }
  );

  const remainingMs = timerState ? getRemainingTime(timerState) : 0;
  const isLoading = isLoadingTimer || isLoadingSlack;

  const handleStartFocus = async () => {
    await launchCommand({ name: "start-focus", type: LaunchType.Background });
    await revalidateTimer();
  };

  const handleStartShortBreak = async () => {
    await launchCommand({
      name: "start-short-break",
      type: LaunchType.Background,
    });
    await revalidateTimer();
  };

  const handleStartLongBreak = async () => {
    await launchCommand({
      name: "start-long-break",
      type: LaunchType.Background,
    });
    await revalidateTimer();
  };

  const handleStopTimer = async () => {
    await launchCommand({ name: "stop-timer", type: LaunchType.Background });
    await revalidateTimer();
  };

  const getTitle = (): string | undefined => {
    if (!timerState || !timerState.isRunning || remainingMs <= 0) {
      return undefined;
    }
    return formatTimeMinutesOnly(remainingMs);
  };

  const getIcon = (): Icon => {
    if (!timerState || !timerState.isRunning) {
      return Icon.Clock;
    }
    switch (timerState.type) {
      case "focus":
        return Icon.Bolt;
      case "shortBreak":
      case "longBreak":
        return Icon.Coffee;
    }
  };

  const title = getTitle();
  const icon = getIcon();

  return (
    <MenuBarExtra icon={icon} title={title} isLoading={isLoading}>
      {timerState && timerState.isRunning && remainingMs > 0 ? (
        <>
          <MenuBarExtra.Section title="Current Session">
            <MenuBarExtra.Item
              icon={icon}
              title={`${getTimerTypeLabel(timerState.type)} - ${formatTime(remainingMs)} remaining`}
            />
            {timerState.completedSessions > 0 && (
              <MenuBarExtra.Item
                icon={Icon.CheckCircle}
                title={`${timerState.completedSessions} session${timerState.completedSessions > 1 ? "s" : ""} completed today`}
              />
            )}
          </MenuBarExtra.Section>
          <MenuBarExtra.Section>
            <MenuBarExtra.Item
              icon={Icon.Stop}
              title="Stop Timer"
              onAction={handleStopTimer}
            />
          </MenuBarExtra.Section>
        </>
      ) : (
        <MenuBarExtra.Section title="Start Timer">
          <MenuBarExtra.Item
            icon={Icon.Bolt}
            title={`Focus (${preferences.focusDuration || 25} min)`}
            onAction={handleStartFocus}
          />
          <MenuBarExtra.Item
            icon={Icon.Coffee}
            title={`Short Break (${preferences.shortBreakDuration || 5} min)`}
            onAction={handleStartShortBreak}
          />
          <MenuBarExtra.Item
            icon={Icon.Sun}
            title={`Long Break (${preferences.longBreakDuration || 15} min)`}
            onAction={handleStartLongBreak}
          />
        </MenuBarExtra.Section>
      )}
      <MenuBarExtra.Section title="Slack">
        {isSlackConnected ? (
          <MenuBarExtra.Item icon={Icon.CheckCircle} title="Connected" />
        ) : (
          <MenuBarExtra.Item
            icon={Icon.ExclamationMark}
            title="Not Connected - Set Token in Preferences"
            onAction={openExtensionPreferences}
          />
        )}
      </MenuBarExtra.Section>
      <MenuBarExtra.Section>
        <MenuBarExtra.Item
          icon={Icon.Gear}
          title="Preferences..."
          onAction={openExtensionPreferences}
        />
      </MenuBarExtra.Section>
    </MenuBarExtra>
  );
}
