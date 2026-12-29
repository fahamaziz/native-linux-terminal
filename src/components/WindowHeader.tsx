import React, { useEffect, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";

interface WindowHeaderProps {
  title?: string;
}

export const WindowHeader: React.FC<WindowHeaderProps> = ({ title = "Terminal" }) => {
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    const win = getCurrentWindow();
    win.isMaximized().then(setMaximized).catch(() => {});
  }, []);

  const handleMinimize = () => {
    getCurrentWindow().minimize().catch(() => {});
  };

  const handleToggleMaximize = async () => {
    const win = getCurrentWindow();
    try {
      await win.toggleMaximize();
      setMaximized(await win.isMaximized());
    } catch {
      // ignore
    }
  };

  const handleClose = () => {
    getCurrentWindow().close().catch(() => {});
  };

  return (
    <header className="window-header" data-tauri-drag-region>
      <div className="header-title" data-tauri-drag-region>
        {title}
      </div>

      <div className="window-controls">
        <button
          className="win-btn"
          onClick={handleMinimize}
          title="Minimize"
          aria-label="Minimize"
        >
          <Minus size={14} />
        </button>
        <button
          className="win-btn"
          onClick={handleToggleMaximize}
          title={maximized ? "Restore" : "Maximize"}
          aria-label="Maximize"
        >
          {maximized ? <Copy size={12} /> : <Square size={12} />}
        </button>
        <button
          className="win-btn close"
          onClick={handleClose}
          title="Close"
          aria-label="Close"
        >
          <X size={14} />
        </button>
      </div>
    </header>
  );
};
