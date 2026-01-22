import { environment } from "@raycast/api";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";

const execAsync = promisify(exec);

export async function playSound(soundName: string): Promise<void> {
  const soundPath = path.join(
    environment.assetsPath,
    "sounds",
    `${soundName}.aiff`,
  );
  try {
    await execAsync(`afplay "${soundPath}"`);
  } catch (error) {
    const systemSoundPath = `/System/Library/Sounds/${soundName}.aiff`;
    try {
      await execAsync(`afplay "${systemSoundPath}"`);
    } catch {
      await execAsync(`afplay /System/Library/Sounds/Glass.aiff`);
    }
  }
}

export async function playTimerStart(): Promise<void> {
  await playSound("Blow");
}

export async function playTimerComplete(): Promise<void> {
  await playSound("Glass");
}

export async function playBreakStart(): Promise<void> {
  await playSound("Purr");
}
