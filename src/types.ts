export type ColorSchemeId = "green-on-black" | "classic" | "dark" | "light" | "custom";
export type SidebarThemeId =
  | "purple"
  | "violet"
  | "indigo"
  | "emerald"
  | "cyan"
  | "amber"
  | "rose"
  | "slate";
export type CursorStyle = "block" | "underline" | "bar";

export interface Preferences {
  colorScheme: ColorSchemeId;
  backgroundColor: string;
  foregroundColor: string;
  cursorColor: string;
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  opacity: number;

  defaultShell: string;
  defaultWorkingDir: string;
  scrollback: number;
  cursorStyle: CursorStyle;
  cursorBlink: boolean;
  copyOnSelection: boolean;
  confirmBeforeClose: boolean;

  sidebarVisible: boolean;
  sidebarWidth: number;
  sidebarTheme: SidebarThemeId;
  statusBarVisible: boolean;
}

export interface SystemInfo {
  username: string;
  homeDir: string;
  defaultShell: string;
  availableShells: string[];
}

export interface SessionCreated {
  sessionId: string;
  shell: string;
  cwd: string;
  pid: number | null;
}

export interface PtyOutputEvent {
  sessionId: string;
  data: string;
}

export interface PtyExitEvent {
  sessionId: string;
  exitCode: number | null;
}

export interface PaneState {
  paneId: string;
  sessionId: string;
  shell: string;
  cwd: string;
  exited: boolean;
  exitCode: number | null;
}

export type SplitDirection = "horizontal" | "vertical";

export type LayoutNode =
  | {
      type: "leaf";
      paneId: string;
    }
  | {
      type: "split";
      id: string;
      direction: SplitDirection;
      ratio: number; // 0.1 to 0.9
      first: LayoutNode;
      second: LayoutNode;
    };

export interface TerminalTab {
  tabId: string;
  title: string;
  layout: LayoutNode;
  activePaneId: string;
  panes: Record<string, PaneState>;
}
