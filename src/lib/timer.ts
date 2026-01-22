import { LocalStorage } from "@raycast/api";
import { homedir } from "os";
import { writeFileSync, readFileSync, unlinkSync, existsSync } from "fs";
import { TimerState, TimerType } from "../types";

const TIMER_STATE_KEY = "pomodoro-timer-state";
const SHARED_STATE_FILE = `${homedir()}/.pomodoro_state`;

function writeSharedState(state: TimerState | null): void {
  try {
    if (state === null) {
      if (existsSync(SHARED_STATE_FILE)) {
        unlinkSync(SHARED_STATE_FILE);
      }
      return;
    }

    const typeMap: Record<TimerType, string> = {
      focus: "focus",
      shortBreak: "short_break",
      longBreak: "long_break",
    };

    const endTime = Math.floor((state.startTime + state.duration) / 1000);
    const durationMinutes = Math.floor(state.duration / 60000);
    const sharedFormat = `${typeMap[state.type]}|${endTime}|${durationMinutes}`;
    writeFileSync(SHARED_STATE_FILE, sharedFormat);
  } catch (error) {
    console.error("Failed to write shared state:", error);
  }
}

function readSharedState(): TimerState | null {
  try {
    if (!existsSync(SHARED_STATE_FILE)) {
      return null;
    }

    const content = readFileSync(SHARED_STATE_FILE, "utf-8").trim();
    const [type, endTimeStr, durationStr] = content.split("|");

    if (!type || !endTimeStr || type === "idle") {
      return null;
    }

    const typeMap: Record<string, TimerType> = {
      focus: "focus",
      short_break: "shortBreak",
      long_break: "longBreak",
    };

    const endTime = parseInt(endTimeStr) * 1000;
    const durationMs = parseInt(durationStr) * 60 * 1000;
    const startTime = endTime - durationMs;

    return {
      type: typeMap[type] || "focus",
      startTime,
      duration: durationMs,
      isRunning: true,
      completedSessions: 0,
    };
  } catch {
    return null;
  }
}

export async function getTimerState(): Promise<TimerState | null> {
  const stored = await LocalStorage.getItem<string>(TIMER_STATE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored) as TimerState;
    } catch {
      // Fall through to shared state
    }
  }

  return readSharedState();
}

export async function setTimerState(state: TimerState): Promise<void> {
  await LocalStorage.setItem(TIMER_STATE_KEY, JSON.stringify(state));
  writeSharedState(state);
}

export async function clearTimerState(): Promise<void> {
  await LocalStorage.removeItem(TIMER_STATE_KEY);
  writeSharedState(null);
}

export async function startTimer(
  type: TimerType,
  durationMinutes: number,
  completedSessions: number = 0,
): Promise<TimerState> {
  const state: TimerState = {
    type,
    startTime: Date.now(),
    duration: durationMinutes * 60 * 1000,
    isRunning: true,
    completedSessions,
  };
  await setTimerState(state);
  return state;
}

export async function stopTimer(): Promise<TimerState | null> {
  const state = await getTimerState();
  if (state) {
    await clearTimerState();
  }
  return state;
}

export function getRemainingTime(state: TimerState): number {
  if (!state.isRunning) return 0;

  const elapsed = Date.now() - state.startTime;
  const remaining = state.duration - elapsed;
  return Math.max(0, remaining);
}

export function isTimerExpired(state: TimerState): boolean {
  return getRemainingTime(state) <= 0;
}

export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export function formatTimeMinutesOnly(milliseconds: number): string {
  const totalSeconds = Math.ceil(milliseconds / 1000);
  const minutes = Math.ceil(totalSeconds / 60);
  return `${minutes}m`;
}

export function getTimerTypeLabel(type: TimerType): string {
  switch (type) {
    case "focus":
      return "Focus";
    case "shortBreak":
      return "Short Break";
    case "longBreak":
      return "Long Break";
  }
}

export async function incrementCompletedSessions(): Promise<number> {
  const state = await getTimerState();
  const current = state?.completedSessions ?? 0;
  return current + 1;
}
