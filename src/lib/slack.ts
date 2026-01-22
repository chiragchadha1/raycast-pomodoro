import { SlackAPIResponse, SlackDNDResponse } from "../types";

const SLACK_API_BASE = "https://slack.com/api";

async function slackApiCall<T extends SlackAPIResponse>(
  endpoint: string,
  token: string,
  body?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(`${SLACK_API_BASE}/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new Error(
      `Slack API error: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as T;

  if (!data.ok) {
    throw new Error(`Slack API error: ${data.error || "Unknown error"}`);
  }

  return data;
}

export async function setSlackStatus(
  token: string,
  statusText: string,
  statusEmoji: string,
  expirationMinutes: number,
): Promise<void> {
  const expirationTime = Math.floor(Date.now() / 1000) + expirationMinutes * 60;

  await slackApiCall("users.profile.set", token, {
    profile: {
      status_text: statusText,
      status_emoji: statusEmoji,
      status_expiration: expirationTime,
    },
  });
}

export async function clearSlackStatus(token: string): Promise<void> {
  await slackApiCall("users.profile.set", token, {
    profile: {
      status_text: "",
      status_emoji: "",
      status_expiration: 0,
    },
  });
}

export async function enableDND(
  token: string,
  minutes: number,
): Promise<SlackDNDResponse> {
  return slackApiCall<SlackDNDResponse>("dnd.setSnooze", token, {
    num_minutes: minutes,
  });
}

export async function disableDND(token: string): Promise<void> {
  try {
    await slackApiCall("dnd.endSnooze", token);
  } catch (error) {
    if (error instanceof Error && error.message.includes("snooze_not_active")) {
      return;
    }
    throw error;
  }
}

export async function getDNDInfo(token: string): Promise<SlackDNDResponse> {
  return slackApiCall<SlackDNDResponse>("dnd.info", token);
}
