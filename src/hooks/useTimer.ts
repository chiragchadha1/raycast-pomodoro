import { useEffect, useState, useCallback } from "react";
import { getPreferenceValues } from "@raycast/api";
import { TimerState, TimerType, TimerPreferences } from "../types";
import {
  getTimerState,
  startTimer as startTimerLib,
  stopTimer as stopTimerLib,
  getRemainingTime,
  isTimerExpired,
  formatTime,
} from "../lib/timer";

interface UseTimerResult {
  timerState: TimerState | null;
  remainingTime: number;
  formattedTime: string;
  isRunning: boolean;
  isExpired: boolean;
  startFocus: () => Promise<TimerState>;
  startShortBreak: () => Promise<TimerState>;
  startLongBreak: () => Promise<TimerState>;
  stop: () => Promise<TimerState | null>;
  refresh: () => Promise<void>;
}

export function useTimer(): UseTimerResult {
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const [remainingTime, setRemainingTime] = useState<number>(0);
  const preferences = getPreferenceValues<TimerPreferences>();

  const refresh = useCallback(async () => {
    const state = await getTimerState();
    setTimerState(state);
    if (state) {
      setRemainingTime(getRemainingTime(state));
    } else {
      setRemainingTime(0);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!timerState?.isRunning) return;

    const interval = setInterval(() => {
      const remaining = getRemainingTime(timerState);
      setRemainingTime(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [timerState]);

  const getDuration = (type: TimerType): number => {
    switch (type) {
      case "focus":
        return parseInt(preferences.focusDuration) || 25;
      case "shortBreak":
        return parseInt(preferences.shortBreakDuration) || 5;
      case "longBreak":
        return parseInt(preferences.longBreakDuration) || 15;
    }
  };

  const startFocus = useCallback(async () => {
    const duration = getDuration("focus");
    const completedSessions = timerState?.completedSessions ?? 0;
    const state = await startTimerLib("focus", duration, completedSessions);
    setTimerState(state);
    setRemainingTime(state.duration);
    return state;
  }, [timerState?.completedSessions, preferences.focusDuration]);

  const startShortBreak = useCallback(async () => {
    const duration = getDuration("shortBreak");
    const completedSessions = timerState?.completedSessions ?? 0;
    const state = await startTimerLib(
      "shortBreak",
      duration,
      completedSessions,
    );
    setTimerState(state);
    setRemainingTime(state.duration);
    return state;
  }, [timerState?.completedSessions, preferences.shortBreakDuration]);

  const startLongBreak = useCallback(async () => {
    const duration = getDuration("longBreak");
    const state = await startTimerLib("longBreak", duration, 0);
    setTimerState(state);
    setRemainingTime(state.duration);
    return state;
  }, [preferences.longBreakDuration]);

  const stop = useCallback(async () => {
    const state = await stopTimerLib();
    setTimerState(null);
    setRemainingTime(0);
    return state;
  }, []);

  const isRunning = timerState?.isRunning ?? false;
  const isExpired = timerState ? isTimerExpired(timerState) : false;
  const formattedTime = formatTime(remainingTime);

  return {
    timerState,
    remainingTime,
    formattedTime,
    isRunning,
    isExpired,
    startFocus,
    startShortBreak,
    startLongBreak,
    stop,
    refresh,
  };
}
