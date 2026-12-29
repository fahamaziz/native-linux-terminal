import { invoke } from "@tauri-apps/api/core";
import { listen, UnlistenFn } from "@tauri-apps/api/event";
import {
  Preferences,
  PtyExitEvent,
  PtyOutputEvent,
  SessionCreated,
  SystemInfo,
} from "../types";

export async function getSystemInfo(): Promise<SystemInfo> {
  return invoke<SystemInfo>("get_system_info");
}

export async function createTerminalSession(params: {
  shell?: string;
  cwd?: string;
  cols?: number;
  rows?: number;
}): Promise<SessionCreated> {
  return invoke<SessionCreated>("create_terminal_session", params);
}

export async function writeTerminal(sessionId: string, data: string): Promise<void> {
  return invoke<void>("write_terminal", { sessionId, data });
}

export async function resizeTerminal(
  sessionId: string,
  cols: number,
  rows: number
): Promise<void> {
  return invoke<void>("resize_terminal", { sessionId, cols, rows });
}

export async function getTerminalCwd(sessionId: string): Promise<string> {
  return invoke<string>("get_terminal_cwd", { sessionId });
}

export async function closeTerminalSession(sessionId: string): Promise<void> {
  return invoke<void>("close_terminal_session", { sessionId });
}

export async function loadPreferences(): Promise<Preferences> {
  return invoke<Preferences>("load_preferences");
}

export async function savePreferences(prefs: Preferences): Promise<void> {
  return invoke<void>("save_preferences", { prefs });
}

export async function onPtyOutput(
  handler: (event: PtyOutputEvent) => void
): Promise<UnlistenFn> {
  return listen<PtyOutputEvent>("pty-output", (e) => handler(e.payload));
}

export async function onPtyExit(
  handler: (event: PtyExitEvent) => void
): Promise<UnlistenFn> {
  return listen<PtyExitEvent>("pty-exit", (e) => handler(e.payload));
}
