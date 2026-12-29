import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  Edit3,
  Plus,
  Rows2,
  Settings,
  Terminal as TerminalIcon,
  User,
  X,
} from "lucide-react";
import { PaneState, SidebarThemeId, TerminalTab } from "../types";
import { SIDEBAR_THEMES } from "../styles/themes";

interface SidebarProps {
  username: string;
  tabs: TerminalTab[];
  activeTabId: string | null;
  activePane: PaneState | null;
  visible: boolean;
  width: number;
  theme: SidebarThemeId;
  onToggleVisible: () => void;
  onNewSession: () => void;
  onSplitHorizontal: () => void;
  onSplitVertical: () => void;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onRenameTab: (tabId: string, newTitle: string) => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  username,
  tabs,
  activeTabId,
  activePane,
  visible,
  width,
  theme,
  onToggleVisible,
  onNewSession,
  onSplitHorizontal,
  onSplitVertical,
  onSelectTab,
  onCloseTab,
  onRenameTab,
  onOpenSettings,
}) => {
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const themePreset = SIDEBAR_THEMES[theme] ?? SIDEBAR_THEMES.purple;

  if (!visible) {
    return (
      <button
        className="sidebar-expand-tab"
        style={{
          background: themePreset.background,
          color: themePreset.iconColor,
          borderRight: `1px solid ${themePreset.borderColor}`,
        }}
        onClick={onToggleVisible}
        title="Expand sidebar"
        aria-label="Expand sidebar"
      >
        <ChevronRight size={14} />
      </button>
    );
  }

  const startRename = (tab: TerminalTab) => {
    setEditingTabId(tab.tabId);
    setDraftTitle(tab.title);
  };

  const commitRename = (tabId: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameTab(tabId, trimmed);
    }
    setEditingTabId(null);
  };

  return (
    <aside
      className="sidebar"
      style={
        {
          width: `${width}px`,
          background: themePreset.background,
          color: themePreset.primaryText,
          "--sb-bg": themePreset.background,
          "--sb-text": themePreset.primaryText,
          "--sb-text-secondary": themePreset.secondaryText,
          "--sb-btn-bg": themePreset.buttonBg,
          "--sb-btn-text": themePreset.buttonText,
          "--sb-btn-hover": themePreset.buttonHover,
          "--sb-active-bg": themePreset.activeSessionBg,
          "--sb-active-text": themePreset.activeSessionText,
          "--sb-accent": themePreset.accentColor,
          "--sb-icon": themePreset.iconColor,
          "--sb-border": themePreset.borderColor,
          "--sb-divider": themePreset.dividerColor,
          "--sb-focus": themePreset.focusIndicator,
        } as React.CSSProperties
      }
    >
      {/* User Profile */}
      <div className="sidebar-profile">
        <div className="sidebar-avatar" title={`Linux user: ${username}`}>
          <User size={18} strokeWidth={2.2} />
        </div>
        <div className="sidebar-username" title={username}>
          {username || "USER"}
        </div>
      </div>

      {/* Rounded pill controls matching terminal.fig */}
      <div className="sidebar-controls">
        <button
          className="sidebar-pill-btn"
          onClick={onNewSession}
          title="New terminal session (Ctrl+Shift+T)"
        >
          <Plus size={16} strokeWidth={2.4} />
        </button>
        <div className="sidebar-split-row">
          <button
            className="sidebar-pill-btn"
            onClick={onSplitHorizontal}
            title="Split terminal horizontally"
          >
            <Columns2 size={15} strokeWidth={2.2} />
          </button>
          <button
            className="sidebar-pill-btn"
            onClick={onSplitVertical}
            title="Split terminal vertically"
          >
            <Rows2 size={15} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {/* Session List */}
      <div className="sidebar-section-label">Sessions</div>
      <div className="sidebar-sessions">
        {tabs.length === 0 ? (
          <div className="sidebar-empty">
            No active sessions. Click + above to launch a shell.
          </div>
        ) : (
          tabs.map((tab) => {
            const isActive = tab.tabId === activeTabId;
            const isEditing = editingTabId === tab.tabId;
            const paneCount = Object.keys(tab.panes).length;
            return (
              <div
                key={tab.tabId}
                className={`session-item ${isActive ? "active" : ""}`}
                onClick={() => onSelectTab(tab.tabId)}
                onDoubleClick={() => startRename(tab)}
                title={tab.title}
              >
                <TerminalIcon size={13} style={{ flexShrink: 0 }} />
                {isEditing ? (
                  <input
                    className="session-item-input"
                    value={draftTitle}
                    autoFocus
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => commitRename(tab.tabId)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitRename(tab.tabId);
                      if (e.key === "Escape") setEditingTabId(null);
                    }}
                  />
                ) : (
                  <span className="session-item-name">
                    {tab.title}
                    {paneCount > 1 ? ` (${paneCount})` : ""}
                  </span>
                )}
                {!isEditing && (
                  <div className="session-item-actions">
                    <button
                      className="session-icon-btn"
                      title="Rename session"
                      onClick={(e) => {
                        e.stopPropagation();
                        startRename(tab);
                      }}
                    >
                      <Edit3 size={11} />
                    </button>
                    <button
                      className="session-icon-btn"
                      title="Close session"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCloseTab(tab.tabId);
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Active session info moved into sidebar */}
      {activePane && (
        <div className="sidebar-session-info" title={`${activePane.shell} — ${activePane.cwd}`}>
          <div className="sidebar-info-row">
            <span className={`status-dot ${activePane.exited ? "exited" : ""}`} />
            <span className="sidebar-info-shell">
              {activePane.shell.split("/").pop() || activePane.shell}
            </span>
          </div>
          <div className="sidebar-info-cwd">{activePane.cwd}</div>
        </div>
      )}

      {/* Collapse chevron on right edge */}
      <button
        className="sidebar-collapse-btn"
        onClick={onToggleVisible}
        title="Collapse sidebar"
        aria-label="Collapse sidebar"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Settings at bottom */}
      <div className="sidebar-footer">
        <button
          className="sidebar-settings-btn"
          onClick={onOpenSettings}
          title="Open terminal preferences"
        >
          <span className="sidebar-settings-circle">
            <Settings size={15} />
          </span>
          <span className="sidebar-settings-label">SETTINGS</span>
        </button>
      </div>
    </aside>
  );
};
