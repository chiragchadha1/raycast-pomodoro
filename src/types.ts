export type TimerType = "focus" | "shortBreak" | "longBreak";

export interface TimerState {
  type: TimerType;
  startTime: number;
  duration: number;
  isRunning: boolean;
  completedSessions: number;
}

export interface TimerPreferences {
  focusDuration: string;
  shortBreakDuration: string;
  longBreakDuration: string;
  sessionsBeforeLongBreak: string;
  statusText: string;
  statusEmoji: string;
  enableSounds: boolean;
  updateSlackStatus: boolean;
  enableSlackDND: boolean;
  slackToken?: string;
}

export interface SlackStatus {
  status_text: string;
  status_emoji: string;
  status_expiration: number;
}

export interface SlackProfile {
  profile: SlackStatus;
}

export interface SlackAPIResponse {
  ok: boolean;
  error?: string;
}

export interface SlackDNDResponse extends SlackAPIResponse {
  snooze_enabled?: boolean;
  snooze_endtime?: number;
}
