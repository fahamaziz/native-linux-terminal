import React from "react";
import { PaneState } from "../types";

interface StatusBarProps {
  visible: boolean;
  sessionTitle: string | null;
  activePane: PaneState | null;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  visible,
  sessionTitle,
  activePane,
}) => {
  if (!visible) return null;

  return (
    <footer className="status-bar">
      <div className="status-group">
        <div className="status-item">
          <span
            className={`status-dot ${!activePane || activePane.exited ? "exited" : ""}`}
          />
          <span>
            {!activePane
              ? "No active session"
              : activePane.exited
              ? `Exited (${activePane.exitCode ?? 0})`
              : "Running"}
          </span>
        </div>
        {sessionTitle && (
          <div className="status-item" title={`Session: ${sessionTitle}`}>
            <strong>{sessionTitle}</strong>
          </div>
        )}
        {activePane && (
          <div className="status-item" title={`Working directory: ${activePane.cwd}`}>
            <span>{activePane.cwd}</span>
          </div>
        )}
      </div>

      <div className="status-group">
        {activePane && (
          <div className="status-item" title={`Shell: ${activePane.shell}`}>
            <span>{activePane.shell}</span>
          </div>
        )}
      </div>
    </footer>
  );
};
