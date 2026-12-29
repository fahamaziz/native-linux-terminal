import React, { useState } from "react";
import { Check, X } from "lucide-react";
import { ColorSchemeId, CursorStyle, Preferences, SidebarThemeId, SystemInfo } from "../types";
import { COLOR_SCHEMES, SIDEBAR_THEMES } from "../styles/themes";

interface SettingsModalProps {
  open: boolean;
  preferences: Preferences;
  systemInfo: SystemInfo | null;
  onUpdate: (next: Preferences) => void;
  onClose: () => void;
}

type SettingsTab = "appearance" | "behavior" | "interface";

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  preferences,
  systemInfo,
  onUpdate,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>("appearance");

  if (!open) return null;

  const updateField = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    onUpdate({ ...preferences, [key]: value });
  };

  const handleSchemeChange = (schemeId: ColorSchemeId) => {
    if (schemeId === "custom") {
      updateField("colorScheme", "custom");
      return;
    }
    const preset = COLOR_SCHEMES[schemeId];
    onUpdate({
      ...preferences,
      colorScheme: schemeId,
      backgroundColor: preset.backgroundColor,
      foregroundColor: preset.foregroundColor,
      cursorColor: preset.cursorColor,
    });
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="settings-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="settings-header">
          <div className="settings-title">Terminal Preferences</div>
          <button className="header-action-btn" onClick={onClose} aria-label="Close settings">
            <X size={16} />
          </button>
        </div>

        <div className="settings-tabs">
          <button
            className={`settings-tab-btn ${activeTab === "appearance" ? "active" : ""}`}
            onClick={() => setActiveTab("appearance")}
          >
            Appearance
          </button>
          <button
            className={`settings-tab-btn ${activeTab === "behavior" ? "active" : ""}`}
            onClick={() => setActiveTab("behavior")}
          >
            Behavior
          </button>
          <button
            className={`settings-tab-btn ${activeTab === "interface" ? "active" : ""}`}
            onClick={() => setActiveTab("interface")}
          >
            Interface
          </button>
        </div>

        <div className="settings-body">
          {activeTab === "appearance" && (
            <>
              <div className="settings-section-heading">Sidebar Appearance</div>
              <div className="sidebar-theme-grid">
                {Object.values(SIDEBAR_THEMES).map((theme) => {
                  const selected = (preferences.sidebarTheme || "purple") === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      className={`sidebar-theme-card ${selected ? "selected" : ""}`}
                      onClick={() => updateField("sidebarTheme", theme.id as SidebarThemeId)}
                      title={theme.name}
                    >
                      <div
                        className="sidebar-theme-preview"
                        style={{
                          background: theme.background,
                          borderColor: theme.borderColor,
                        }}
                      >
                        <div
                          className="stp-btn"
                          style={{ background: theme.buttonBg }}
                        />
                        <div
                          className="stp-active"
                          style={{
                            background: theme.activeSessionBg,
                            color: theme.activeSessionText,
                          }}
                        >
                          <span
                            className="stp-dot"
                            style={{ background: theme.accentColor }}
                          />
                        </div>
                        <div className="stp-footer" style={{ borderTopColor: theme.dividerColor }}>
                          <span
                            className="stp-circle"
                            style={{ background: theme.buttonBg }}
                          />
                          <span
                            className="stp-line"
                            style={{ background: theme.primaryText }}
                          />
                        </div>
                      </div>
                      <div className="sidebar-theme-meta">
                        <span className="sidebar-theme-name">{theme.name}</span>
                        {selected && <Check size={13} className="sidebar-theme-check" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="settings-section-heading">Terminal Appearance</div>
              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Color Scheme</span>
                  <span className="setting-label-desc">Preset or custom terminal palette</span>
                </div>
                <select
                  className="setting-select"
                  value={preferences.colorScheme}
                  onChange={(e) => handleSchemeChange(e.target.value as ColorSchemeId)}
                >
                  <option value="green-on-black">Green on Black (Reference)</option>
                  <option value="classic">Classic Terminal</option>
                  <option value="dark">Dark Modern</option>
                  <option value="light">Light</option>
                  <option value="custom">Custom Colors</option>
                </select>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Background Color</span>
                  <span className="setting-label-desc">Terminal workspace background</span>
                </div>
                <input
                  type="color"
                  className="setting-color"
                  value={preferences.backgroundColor}
                  onChange={(e) =>
                    onUpdate({
                      ...preferences,
                      colorScheme: "custom",
                      backgroundColor: e.target.value,
                    })
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Foreground Color</span>
                  <span className="setting-label-desc">Default terminal text color</span>
                </div>
                <input
                  type="color"
                  className="setting-color"
                  value={preferences.foregroundColor}
                  onChange={(e) =>
                    onUpdate({
                      ...preferences,
                      colorScheme: "custom",
                      foregroundColor: e.target.value,
                    })
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Cursor Color</span>
                  <span className="setting-label-desc">Terminal caret color</span>
                </div>
                <input
                  type="color"
                  className="setting-color"
                  value={preferences.cursorColor}
                  onChange={(e) =>
                    onUpdate({
                      ...preferences,
                      colorScheme: "custom",
                      cursorColor: e.target.value,
                    })
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Font Family</span>
                  <span className="setting-label-desc">Monospaced font stack</span>
                </div>
                <input
                  type="text"
                  className="setting-input"
                  value={preferences.fontFamily}
                  onChange={(e) => updateField("fontFamily", e.target.value)}
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Font Size (px)</span>
                  <span className="setting-label-desc">Ctrl+Shift++ / Ctrl+- to adjust</span>
                </div>
                <input
                  type="number"
                  min={9}
                  max={32}
                  className="setting-input"
                  value={preferences.fontSize}
                  onChange={(e) =>
                    updateField("fontSize", Math.min(32, Math.max(9, Number(e.target.value) || 14)))
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Line Height</span>
                  <span className="setting-label-desc">Vertical spacing multiplier</span>
                </div>
                <input
                  type="number"
                  step={0.05}
                  min={1.0}
                  max={2.0}
                  className="setting-input"
                  value={preferences.lineHeight}
                  onChange={(e) =>
                    updateField(
                      "lineHeight",
                      Math.min(2.0, Math.max(1.0, Number(e.target.value) || 1.25))
                    )
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Terminal Opacity</span>
                  <span className="setting-label-desc">Pane opacity (0.5 – 1.0)</span>
                </div>
                <input
                  type="number"
                  step={0.05}
                  min={0.5}
                  max={1.0}
                  className="setting-input"
                  value={preferences.opacity}
                  onChange={(e) =>
                    updateField(
                      "opacity",
                      Math.min(1.0, Math.max(0.5, Number(e.target.value) || 1.0))
                    )
                  }
                />
              </div>
            </>
          )}

          {activeTab === "behavior" && (
            <>
              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Default Shell</span>
                  <span className="setting-label-desc">Detected from /etc/shells</span>
                </div>
                <select
                  className="setting-select"
                  value={preferences.defaultShell || systemInfo?.defaultShell || ""}
                  onChange={(e) => updateField("defaultShell", e.target.value)}
                >
                  {(systemInfo?.availableShells ?? ["/bin/bash"]).map((sh) => (
                    <option key={sh} value={sh}>
                      {sh}
                    </option>
                  ))}
                </select>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Default Starting Directory</span>
                  <span className="setting-label-desc">Leave blank for user home directory</span>
                </div>
                <input
                  type="text"
                  className="setting-input"
                  placeholder={systemInfo?.homeDir || "/home/user"}
                  value={preferences.defaultWorkingDir}
                  onChange={(e) => updateField("defaultWorkingDir", e.target.value)}
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Scrollback Buffer Lines</span>
                  <span className="setting-label-desc">Max lines retained in terminal history</span>
                </div>
                <input
                  type="number"
                  min={500}
                  max={100000}
                  step={500}
                  className="setting-input"
                  value={preferences.scrollback}
                  onChange={(e) =>
                    updateField(
                      "scrollback",
                      Math.min(100000, Math.max(500, Number(e.target.value) || 5000))
                    )
                  }
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Cursor Style</span>
                  <span className="setting-label-desc">Shape of the terminal cursor</span>
                </div>
                <select
                  className="setting-select"
                  value={preferences.cursorStyle}
                  onChange={(e) => updateField("cursorStyle", e.target.value as CursorStyle)}
                >
                  <option value="block">Block</option>
                  <option value="underline">Underline</option>
                  <option value="bar">Bar</option>
                </select>
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Cursor Blink</span>
                  <span className="setting-label-desc">Blink the terminal cursor</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.cursorBlink}
                  onChange={(e) => updateField("cursorBlink", e.target.checked)}
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Copy on Selection</span>
                  <span className="setting-label-desc">Automatically copy selected text</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.copyOnSelection}
                  onChange={(e) => updateField("copyOnSelection", e.target.checked)}
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Confirm Before Closing Active Session</span>
                  <span className="setting-label-desc">Prompt when closing a running shell</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.confirmBeforeClose}
                  onChange={(e) => updateField("confirmBeforeClose", e.target.checked)}
                />
              </div>
            </>
          )}

          {activeTab === "interface" && (
            <>
              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Show Left Sidebar</span>
                  <span className="setting-label-desc">Session navigation sidebar</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.sidebarVisible}
                  onChange={(e) => updateField("sidebarVisible", e.target.checked)}
                />
              </div>

              <div className="setting-row">
                <div className="setting-label">
                  <span className="setting-label-title">Sidebar Width (px)</span>
                  <span className="setting-label-desc">180px – 340px</span>
                </div>
                <input
                  type="number"
                  min={180}
                  max={340}
                  className="setting-input"
                  value={preferences.sidebarWidth}
                  onChange={(e) =>
                    updateField(
                      "sidebarWidth",
                      Math.min(340, Math.max(180, Number(e.target.value) || 220))
                    )
                  }
                />
              </div>
            </>
          )}
        </div>

        <div className="settings-footer">
          <button className="btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
