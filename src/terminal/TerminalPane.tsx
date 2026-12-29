import React, { useEffect, useRef } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { SearchAddon } from "@xterm/addon-search";
import { WebLinksAddon } from "@xterm/addon-web-links";
import { Unicode11Addon } from "@xterm/addon-unicode11";
import { PaneState, Preferences } from "../types";
import { resolveTerminalTheme } from "../styles/themes";
import { onPtyOutput, resizeTerminal, writeTerminal } from "../sessions/ipc";

interface TerminalPaneProps {
  pane: PaneState;
  isFocused: boolean;
  isTabActive: boolean;
  preferences: Preferences;
  searchQuery: string;
  searchTrigger: { direction: "next" | "prev"; seq: number };
  onFocus: () => void;
  onReopenPane: (paneId: string) => void;
  onClosePane: (paneId: string) => void;
  onOpenSearch: () => void;
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({
  pane,
  isFocused,
  isTabActive,
  preferences,
  searchQuery,
  searchTrigger,
  onFocus,
  onReopenPane,
  onClosePane,
  onOpenSearch,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const searchRef = useRef<SearchAddon | null>(null);
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const theme = resolveTerminalTheme(
      preferences.colorScheme,
      preferences.backgroundColor,
      preferences.foregroundColor,
      preferences.cursorColor
    );

    const term = new Terminal({
      cursorStyle: preferences.cursorStyle,
      cursorBlink: preferences.cursorBlink,
      fontFamily: preferences.fontFamily,
      fontSize: preferences.fontSize,
      lineHeight: preferences.lineHeight,
      scrollback: preferences.scrollback,
      allowProposedApi: true,
      theme,
      macOptionIsMeta: false,
      rightClickSelectsWord: true,
    });

    const fitAddon = new FitAddon();
    const searchAddon = new SearchAddon();
    const webLinksAddon = new WebLinksAddon();
    const unicodeAddon = new Unicode11Addon();

    term.loadAddon(fitAddon);
    term.loadAddon(searchAddon);
    term.loadAddon(webLinksAddon);
    term.loadAddon(unicodeAddon);
    term.unicode.activeVersion = "11";

    term.open(container);
    fitAddon.fit();

    termRef.current = term;
    fitRef.current = fitAddon;
    searchRef.current = searchAddon;

    // Initial PTY resize to match actual xterm geometry
    resizeTerminal(pane.sessionId, term.cols, term.rows).catch(() => {});

    // Custom key handler for copy/paste/find without intercepting shell keys (Ctrl+C, Ctrl+D, Ctrl+L, etc.)
    term.attachCustomKeyEventHandler((ev: KeyboardEvent) => {
      if (ev.type !== "keydown") return true;

      if (ev.ctrlKey && ev.shiftKey && ev.key.toLowerCase() === "c") {
        const sel = term.getSelection();
        if (sel) {
          navigator.clipboard.writeText(sel).catch(() => {});
        }
        return false;
      }

      if (ev.ctrlKey && ev.shiftKey && ev.key.toLowerCase() === "v") {
        navigator.clipboard
          .readText()
          .then((text) => {
            if (text) writeTerminal(pane.sessionId, text).catch(() => {});
          })
          .catch(() => {});
        return false;
      }

      if (ev.ctrlKey && ev.shiftKey && ev.key.toLowerCase() === "f") {
        onOpenSearch();
        return false;
      }

      // Let app-level tab/font shortcuts bubble to window listener instead of xterm
      if (
        (ev.ctrlKey && ev.shiftKey && ["t", "w", "n", "+", "="].includes(ev.key.toLowerCase())) ||
        (ev.ctrlKey && !ev.shiftKey && ["-", "0", "pageup", "pagedown"].includes(ev.key.toLowerCase()))
      ) {
        return false;
      }

      return true;
    });

    const dataDisposable = term.onData((data) => {
      writeTerminal(pane.sessionId, data).catch(() => {});
    });

    const selectionDisposable = term.onSelectionChange(() => {
      if (prefsRef.current.copyOnSelection) {
        const sel = term.getSelection();
        if (sel) {
          navigator.clipboard.writeText(sel).catch(() => {});
        }
      }
    });

    let unlistenOutput: (() => void) | null = null;
    let disposed = false;

    onPtyOutput((ev) => {
      if (!disposed && ev.sessionId === pane.sessionId) {
        term.write(ev.data);
      }
    }).then((unlisten) => {
      if (disposed) {
        unlisten();
      } else {
        unlistenOutput = unlisten;
      }
    });

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        if (!fitRef.current || !termRef.current) return;
        try {
          fitRef.current.fit();
          resizeTerminal(pane.sessionId, termRef.current.cols, termRef.current.rows).catch(
            () => {}
          );
        } catch {
          // Ignore fit errors when container is hidden/zero-sized
        }
      });
    });
    resizeObserver.observe(container);

    if (isFocused && isTabActive) {
      term.focus();
    }

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      dataDisposable.dispose();
      selectionDisposable.dispose();
      if (unlistenOutput) unlistenOutput();
      term.dispose();
      termRef.current = null;
      fitRef.current = null;
      searchRef.current = null;
    };
  }, [pane.sessionId]);

  // Apply live preference updates without recreating the PTY session
  useEffect(() => {
    const term = termRef.current;
    const fit = fitRef.current;
    if (!term) return;

    const theme = resolveTerminalTheme(
      preferences.colorScheme,
      preferences.backgroundColor,
      preferences.foregroundColor,
      preferences.cursorColor
    );

    term.options.theme = theme;
    term.options.fontFamily = preferences.fontFamily;
    term.options.fontSize = preferences.fontSize;
    term.options.lineHeight = preferences.lineHeight;
    term.options.scrollback = preferences.scrollback;
    term.options.cursorStyle = preferences.cursorStyle;
    term.options.cursorBlink = preferences.cursorBlink;

    if (fit && isTabActive) {
      requestAnimationFrame(() => {
        try {
          fit.fit();
          resizeTerminal(pane.sessionId, term.cols, term.rows).catch(() => {});
        } catch {
          // ignore
        }
      });
    }
  }, [preferences, isTabActive, pane.sessionId]);

  // Focus terminal when pane or tab becomes active
  useEffect(() => {
    if (isFocused && isTabActive) {
      requestAnimationFrame(() => {
        fitRef.current?.fit();
        termRef.current?.focus();
      });
    }
  }, [isFocused, isTabActive]);

  // Search handling for focused pane
  useEffect(() => {
    if (!isFocused || !isTabActive || !searchRef.current) return;
    if (!searchQuery) {
      searchRef.current.clearDecorations();
      return;
    }
    searchRef.current.findNext(searchQuery, { incremental: true });
  }, [searchQuery, isFocused, isTabActive]);

  useEffect(() => {
    if (!isFocused || !isTabActive || !searchRef.current || !searchQuery || searchTrigger.seq === 0) {
      return;
    }
    if (searchTrigger.direction === "next") {
      searchRef.current.findNext(searchQuery);
    } else {
      searchRef.current.findPrevious(searchQuery);
    }
  }, [searchTrigger, isFocused, isTabActive, searchQuery]);

  const bg =
    preferences.colorScheme === "custom"
      ? preferences.backgroundColor
      : resolveTerminalTheme(
          preferences.colorScheme,
          preferences.backgroundColor,
          preferences.foregroundColor,
          preferences.cursorColor
        ).background;

  return (
    <div
      className={`terminal-pane ${isFocused ? "focused" : ""}`}
      style={{ backgroundColor: bg, opacity: preferences.opacity }}
      onMouseDown={() => {
        onFocus();
        termRef.current?.focus();
      }}
    >
      <div ref={hostRef} className="terminal-xterm-host" />
      {pane.exited && (
        <div className="pane-exited-banner">
          <span>
            Shell process exited
            {pane.exitCode !== null ? ` (code ${pane.exitCode})` : ""}.
          </span>
          <div className="pane-exited-actions">
            <button
              className="pane-exited-btn"
              onClick={(e) => {
                e.stopPropagation();
                onReopenPane(pane.paneId);
              }}
            >
              Reopen Shell
            </button>
            <button
              className="pane-exited-btn secondary"
              onClick={(e) => {
                e.stopPropagation();
                onClosePane(pane.paneId);
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
