import { ColorSchemeId, SidebarThemeId } from "../types";

export interface SidebarThemePreset {
  id: SidebarThemeId;
  name: string;
  background: string;
  primaryText: string;
  secondaryText: string;
  buttonBg: string;
  buttonText: string;
  buttonHover: string;
  activeSessionBg: string;
  activeSessionText: string;
  accentColor: string;
  iconColor: string;
  borderColor: string;
  dividerColor: string;
  focusIndicator: string;
}

export const SIDEBAR_THEMES: Record<SidebarThemeId, SidebarThemePreset> = {
  purple: {
    id: "purple",
    name: "Purple",
    background: "#a855f7",
    primaryText: "#0f0f12",
    secondaryText: "rgba(15, 15, 18, 0.72)",
    buttonBg: "#e4e4e7",
    buttonText: "#18181b",
    buttonHover: "#f4f4f5",
    activeSessionBg: "#111113",
    activeSessionText: "#39d353",
    accentColor: "#39d353",
    iconColor: "#18181b",
    borderColor: "rgba(15, 15, 18, 0.14)",
    dividerColor: "rgba(15, 15, 18, 0.12)",
    focusIndicator: "#111113",
  },
  violet: {
    id: "violet",
    name: "Violet",
    background: "#4c1d95",
    primaryText: "#f5f3ff",
    secondaryText: "#c4b5fd",
    buttonBg: "#5b21b6",
    buttonText: "#f5f3ff",
    buttonHover: "#6d28d9",
    activeSessionBg: "#2e1065",
    activeSessionText: "#ddd6fe",
    accentColor: "#a78bfa",
    iconColor: "#ddd6fe",
    borderColor: "rgba(221, 214, 254, 0.16)",
    dividerColor: "rgba(221, 214, 254, 0.14)",
    focusIndicator: "#c4b5fd",
  },
  indigo: {
    id: "indigo",
    name: "Indigo",
    background: "#312e81",
    primaryText: "#eef2ff",
    secondaryText: "#a5b4fc",
    buttonBg: "#3730a3",
    buttonText: "#eef2ff",
    buttonHover: "#4338ca",
    activeSessionBg: "#1e1b4b",
    activeSessionText: "#c7d2fe",
    accentColor: "#818cf8",
    iconColor: "#c7d2fe",
    borderColor: "rgba(199, 210, 254, 0.16)",
    dividerColor: "rgba(199, 210, 254, 0.14)",
    focusIndicator: "#a5b4fc",
  },
  emerald: {
    id: "emerald",
    name: "Emerald",
    background: "#064e3b",
    primaryText: "#ecfdf5",
    secondaryText: "#6ee7b7",
    buttonBg: "#065f46",
    buttonText: "#ecfdf5",
    buttonHover: "#047857",
    activeSessionBg: "#022c22",
    activeSessionText: "#a7f3d0",
    accentColor: "#34d399",
    iconColor: "#a7f3d0",
    borderColor: "rgba(167, 243, 208, 0.16)",
    dividerColor: "rgba(167, 243, 208, 0.14)",
    focusIndicator: "#6ee7b7",
  },
  cyan: {
    id: "cyan",
    name: "Cyan",
    background: "#164e63",
    primaryText: "#ecfeff",
    secondaryText: "#67e8f9",
    buttonBg: "#155e75",
    buttonText: "#ecfeff",
    buttonHover: "#0e7490",
    activeSessionBg: "#083344",
    activeSessionText: "#a5f3fc",
    accentColor: "#22d3ee",
    iconColor: "#a5f3fc",
    borderColor: "rgba(165, 243, 252, 0.16)",
    dividerColor: "rgba(165, 243, 252, 0.14)",
    focusIndicator: "#67e8f9",
  },
  amber: {
    id: "amber",
    name: "Amber",
    background: "#78350f",
    primaryText: "#fffbeb",
    secondaryText: "#fcd34d",
    buttonBg: "#92400e",
    buttonText: "#fffbeb",
    buttonHover: "#b45309",
    activeSessionBg: "#451a03",
    activeSessionText: "#fde68a",
    accentColor: "#fbbf24",
    iconColor: "#fde68a",
    borderColor: "rgba(253, 230, 138, 0.18)",
    dividerColor: "rgba(253, 230, 138, 0.14)",
    focusIndicator: "#fcd34d",
  },
  rose: {
    id: "rose",
    name: "Rose",
    background: "#881337",
    primaryText: "#fff1f2",
    secondaryText: "#fda4af",
    buttonBg: "#9f1239",
    buttonText: "#fff1f2",
    buttonHover: "#be123c",
    activeSessionBg: "#4c0519",
    activeSessionText: "#fecdd3",
    accentColor: "#fb7185",
    iconColor: "#fecdd3",
    borderColor: "rgba(254, 205, 211, 0.16)",
    dividerColor: "rgba(254, 205, 211, 0.14)",
    focusIndicator: "#fda4af",
  },
  slate: {
    id: "slate",
    name: "Slate",
    background: "#1e293b",
    primaryText: "#f8fafc",
    secondaryText: "#94a3b8",
    buttonBg: "#334155",
    buttonText: "#f8fafc",
    buttonHover: "#475569",
    activeSessionBg: "#0f172a",
    activeSessionText: "#e2e8f0",
    accentColor: "#38bdf8",
    iconColor: "#cbd5e1",
    borderColor: "rgba(203, 213, 225, 0.14)",
    dividerColor: "rgba(203, 213, 225, 0.12)",
    focusIndicator: "#94a3b8",
  },
};

export interface ColorSchemePreset {
  id: ColorSchemeId;
  name: string;
  backgroundColor: string;
  foregroundColor: string;
  cursorColor: string;
  selectionBackground: string;
  ansi: {
    black: string;
    red: string;
    green: string;
    yellow: string;
    blue: string;
    magenta: string;
    cyan: string;
    white: string;
    brightBlack: string;
    brightRed: string;
    brightGreen: string;
    brightYellow: string;
    brightBlue: string;
    brightMagenta: string;
    brightCyan: string;
    brightWhite: string;
  };
}

export const COLOR_SCHEMES: Record<Exclude<ColorSchemeId, "custom">, ColorSchemePreset> = {
  "green-on-black": {
    id: "green-on-black",
    name: "Green on Black (Default)",
    backgroundColor: "#000000",
    foregroundColor: "#39d353",
    cursorColor: "#39d353",
    selectionBackground: "rgba(57, 211, 83, 0.28)",
    ansi: {
      black: "#000000",
      red: "#ef4444",
      green: "#39d353",
      yellow: "#eab308",
      blue: "#3b82f6",
      magenta: "#c084fc",
      cyan: "#22d3ee",
      white: "#d4d4d8",
      brightBlack: "#52525b",
      brightRed: "#f87171",
      brightGreen: "#4ade80",
      brightYellow: "#facc15",
      brightBlue: "#60a5fa",
      brightMagenta: "#d8b4fe",
      brightCyan: "#67e8f9",
      brightWhite: "#ffffff",
    },
  },
  classic: {
    id: "classic",
    name: "Classic Terminal",
    backgroundColor: "#0d0f12",
    foregroundColor: "#e5e7eb",
    cursorColor: "#e5e7eb",
    selectionBackground: "rgba(229, 231, 235, 0.24)",
    ansi: {
      black: "#111827",
      red: "#ef4444",
      green: "#22c55e",
      yellow: "#f59e0b",
      blue: "#3b82f6",
      magenta: "#a855f7",
      cyan: "#06b6d4",
      white: "#e5e7eb",
      brightBlack: "#4b5563",
      brightRed: "#f87171",
      brightGreen: "#4ade80",
      brightYellow: "#fbbf24",
      brightBlue: "#60a5fa",
      brightMagenta: "#c084fc",
      brightCyan: "#22d3ee",
      brightWhite: "#f9fafb",
    },
  },
  dark: {
    id: "dark",
    name: "Dark Modern",
    backgroundColor: "#11111b",
    foregroundColor: "#cdd6f4",
    cursorColor: "#cba6f7",
    selectionBackground: "rgba(203, 166, 247, 0.26)",
    ansi: {
      black: "#181825",
      red: "#f38ba8",
      green: "#a6e3a1",
      yellow: "#f9e2af",
      blue: "#89b4fa",
      magenta: "#cba6f7",
      cyan: "#94e2d5",
      white: "#bac2de",
      brightBlack: "#585b70",
      brightRed: "#f38ba8",
      brightGreen: "#a6e3a1",
      brightYellow: "#f9e2af",
      brightBlue: "#89b4fa",
      brightMagenta: "#cba6f7",
      brightCyan: "#94e2d5",
      brightWhite: "#cdd6f4",
    },
  },
  light: {
    id: "light",
    name: "Light",
    backgroundColor: "#fafafa",
    foregroundColor: "#18181b",
    cursorColor: "#9333ea",
    selectionBackground: "rgba(147, 51, 234, 0.2)",
    ansi: {
      black: "#18181b",
      red: "#dc2626",
      green: "#16a34a",
      yellow: "#ca8a04",
      blue: "#2563eb",
      magenta: "#9333ea",
      cyan: "#0891b2",
      white: "#e4e4e7",
      brightBlack: "#71717a",
      brightRed: "#ef4444",
      brightGreen: "#22c55e",
      brightYellow: "#eab308",
      brightBlue: "#3b82f6",
      brightMagenta: "#a855f7",
      brightCyan: "#06b6d4",
      brightWhite: "#ffffff",
    },
  },
};

export function resolveTerminalTheme(
  schemeId: ColorSchemeId,
  bg: string,
  fg: string,
  cursor: string
) {
  const base =
    schemeId === "custom" ? COLOR_SCHEMES["green-on-black"] : COLOR_SCHEMES[schemeId];
  return {
    background: schemeId === "custom" ? bg : base.backgroundColor,
    foreground: schemeId === "custom" ? fg : base.foregroundColor,
    cursor: schemeId === "custom" ? cursor : base.cursorColor,
    cursorAccent: schemeId === "custom" ? bg : base.backgroundColor,
    selectionBackground: base.selectionBackground,
    ...base.ansi,
  };
}
