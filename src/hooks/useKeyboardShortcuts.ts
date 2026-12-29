import { useEffect } from "react";

interface ShortcutHandlers {
  onNewTab: () => void;
  onCloseTab: () => void;
  onPrevTab: () => void;
  onNextTab: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
  onOpenSearch: () => void;
}

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey) {
        const key = e.key.toLowerCase();
        if (key === "t" || key === "n") {
          e.preventDefault();
          handlers.onNewTab();
          return;
        }
        if (key === "w") {
          e.preventDefault();
          handlers.onCloseTab();
          return;
        }
        if (key === "f") {
          e.preventDefault();
          handlers.onOpenSearch();
          return;
        }
        if (e.key === "+" || e.key === "=") {
          e.preventDefault();
          handlers.onZoomIn();
          return;
        }
      }

      if (e.ctrlKey && !e.shiftKey) {
        if (e.key === "-") {
          e.preventDefault();
          handlers.onZoomOut();
          return;
        }
        if (e.key === "0") {
          e.preventDefault();
          handlers.onZoomReset();
          return;
        }
        if (e.key === "PageUp") {
          e.preventDefault();
          handlers.onPrevTab();
          return;
        }
        if (e.key === "PageDown") {
          e.preventDefault();
          handlers.onNextTab();
          return;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [handlers]);
}
