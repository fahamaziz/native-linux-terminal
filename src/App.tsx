import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutNode,
  Preferences,
  SplitDirection,
  SystemInfo,
  TerminalTab,
} from "./types";
import {
  closeTerminalSession,
  createTerminalSession,
  getSystemInfo,
  getTerminalCwd,
  loadPreferences,
  onPtyExit,
  savePreferences,
} from "./sessions/ipc";
import { Sidebar } from "./sidebar/Sidebar";
import { WindowHeader } from "./components/WindowHeader";
import { SplitLayout } from "./tabs/SplitLayout";
import { SearchBar } from "./components/SearchBar";
import { SettingsModal } from "./settings/SettingsModal";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";

const DEFAULT_PREFS: Preferences = {
  colorScheme: "green-on-black",
  backgroundColor: "#000000",
  foregroundColor: "#39d353",
  cursorColor: "#39d353",
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Ubuntu Mono', 'DejaVu Sans Mono', monospace",
  fontSize: 14,
  lineHeight: 1.25,
  opacity: 1.0,
  defaultShell: "",
  defaultWorkingDir: "",
  scrollback: 5000,
  cursorStyle: "block",
  cursorBlink: true,
  copyOnSelection: false,
  confirmBeforeClose: true,
  sidebarVisible: true,
  sidebarWidth: 220,
  sidebarTheme: "purple",
  statusBarVisible: true,
};

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function replaceLeafWithSplit(
  node: LayoutNode,
  targetPaneId: string,
  newPaneId: string,
  direction: SplitDirection
): LayoutNode {
  if (node.type === "leaf") {
    if (node.paneId === targetPaneId) {
      return {
        type: "split",
        id: makeId("split"),
        direction,
        ratio: 0.5,
        first: node,
        second: { type: "leaf", paneId: newPaneId },
      };
    }
    return node;
  }
  return {
    ...node,
    first: replaceLeafWithSplit(node.first, targetPaneId, newPaneId, direction),
    second: replaceLeafWithSplit(node.second, targetPaneId, newPaneId, direction),
  };
}

function removeLeafFromLayout(node: LayoutNode, targetPaneId: string): LayoutNode | null {
  if (node.type === "leaf") {
    return node.paneId === targetPaneId ? null : node;
  }
  const nextFirst = removeLeafFromLayout(node.first, targetPaneId);
  const nextSecond = removeLeafFromLayout(node.second, targetPaneId);
  if (!nextFirst && !nextSecond) return null;
  if (!nextFirst) return nextSecond;
  if (!nextSecond) return nextFirst;
  return { ...node, first: nextFirst, second: nextSecond };
}

function updateSplitRatio(node: LayoutNode, splitId: string, ratio: number): LayoutNode {
  if (node.type === "leaf") return node;
  if (node.id === splitId) {
    return { ...node, ratio };
  }
  return {
    ...node,
    first: updateSplitRatio(node.first, splitId, ratio),
    second: updateSplitRatio(node.second, splitId, ratio),
  };
}

function findFirstLeafId(node: LayoutNode): string {
  return node.type === "leaf" ? node.paneId : findFirstLeafId(node.first);
}

export const App: React.FC = () => {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFS);
  const [tabs, setTabs] = useState<TerminalTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTrigger, setSearchTrigger] = useState<{
    direction: "next" | "prev";
    seq: number;
  }>({ direction: "next", seq: 0 });

  const tabCounterRef = useRef(1);
  const initializedRef = useRef(false);

  const updatePreferences = useCallback((next: Preferences) => {
    setPreferences(next);
    savePreferences(next).catch(() => {});
  }, []);

  const createNewTab = useCallback(
    async (prefsOverride?: Preferences) => {
      const activePrefs = prefsOverride ?? preferences;
      const created = await createTerminalSession({
        shell: activePrefs.defaultShell || undefined,
        cwd: activePrefs.defaultWorkingDir || undefined,
        cols: 80,
        rows: 24,
      });

      const paneId = makeId("pane");
      const tabId = makeId("tab");
      const num = tabCounterRef.current++;
      const shellBase = created.shell.split("/").pop() || "shell";

      const newTab: TerminalTab = {
        tabId,
        title: `${shellBase} #${num}`,
        layout: { type: "leaf", paneId },
        activePaneId: paneId,
        panes: {
          [paneId]: {
            paneId,
            sessionId: created.sessionId,
            shell: created.shell,
            cwd: created.cwd,
            exited: false,
            exitCode: null,
          },
        },
      };

      setTabs((prev) => [...prev, newTab]);
      setActiveTabId(tabId);
    },
    [preferences]
  );

  // Initial startup: load system info, preferences, and spawn initial shell
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    Promise.all([getSystemInfo(), loadPreferences()])
      .then(([sys, prefs]) => {
        setSystemInfo(sys);
        setPreferences(prefs);
        return createNewTab(prefs);
      })
      .catch((err) => {
        console.error("Failed to initialize terminal:", err);
      });
  }, [createNewTab]);

  // Listen for PTY process exits
  useEffect(() => {
    let unlisten: (() => void) | null = null;
    onPtyExit((ev) => {
      setTabs((prev) =>
        prev.map((tab) => {
          const matchingEntry = Object.entries(tab.panes).find(
            ([, p]) => p.sessionId === ev.sessionId
          );
          if (!matchingEntry) return tab;
          const [paneId, pane] = matchingEntry;
          return {
            ...tab,
            panes: {
              ...tab.panes,
              [paneId]: {
                ...pane,
                exited: true,
                exitCode: ev.exitCode,
              },
            },
          };
        })
      );
    }).then((fn) => {
      unlisten = fn;
    });
    return () => {
      if (unlisten) unlisten();
    };
  }, []);

  const activeTab = useMemo(
    () => tabs.find((t) => t.tabId === activeTabId) ?? null,
    [tabs, activeTabId]
  );

  const activePane = useMemo(() => {
    if (!activeTab) return null;
    return activeTab.panes[activeTab.activePaneId] ?? null;
  }, [activeTab]);

  // Poll live working directory of the active pane via /proc/<pid>/cwd
  useEffect(() => {
    if (!activePane || activePane.exited) return;
    const sessionId = activePane.sessionId;
    const tabId = activeTab?.tabId;
    const paneId = activePane.paneId;

    const refreshCwd = () => {
      getTerminalCwd(sessionId)
        .then((cwd) => {
          setTabs((prev) =>
            prev.map((tab) => {
              if (tab.tabId !== tabId) return tab;
              const p = tab.panes[paneId];
              if (!p || p.cwd === cwd) return tab;
              return {
                ...tab,
                panes: { ...tab.panes, [paneId]: { ...p, cwd } },
              };
            })
          );
        })
        .catch(() => {});
    };

    const timer = window.setInterval(refreshCwd, 1200);
    return () => window.clearInterval(timer);
  }, [activePane?.sessionId, activePane?.exited, activePane?.paneId, activeTab?.tabId]);

  const closeTab = useCallback(
    async (tabId: string) => {
      const target = tabs.find((t) => t.tabId === tabId);
      if (!target) return;

      const hasRunningPane = Object.values(target.panes).some((p) => !p.exited);
      if (preferences.confirmBeforeClose && hasRunningPane) {
        const ok = window.confirm(
          `Close "${target.title}" and terminate its active shell process(es)?`
        );
        if (!ok) return;
      }

      await Promise.all(
        Object.values(target.panes).map((p) => closeTerminalSession(p.sessionId).catch(() => {}))
      );

      setTabs((prev) => {
        const idx = prev.findIndex((t) => t.tabId === tabId);
        const remaining = prev.filter((t) => t.tabId !== tabId);
        if (activeTabId === tabId) {
          const nextTab = remaining[Math.min(idx, remaining.length - 1)] ?? null;
          setActiveTabId(nextTab ? nextTab.tabId : null);
        }
        return remaining;
      });
    },
    [tabs, activeTabId, preferences.confirmBeforeClose]
  );

  const renameTab = useCallback((tabId: string, newTitle: string) => {
    setTabs((prev) =>
      prev.map((t) => (t.tabId === tabId ? { ...t, title: newTitle } : t))
    );
  }, []);

  const splitActivePane = useCallback(
    async (direction: SplitDirection) => {
      if (!activeTab) {
        await createNewTab();
        return;
      }
      const currentPane = activeTab.panes[activeTab.activePaneId];
      const created = await createTerminalSession({
        shell: preferences.defaultShell || undefined,
        cwd: currentPane?.cwd || preferences.defaultWorkingDir || undefined,
        cols: 80,
        rows: 24,
      });

      const newPaneId = makeId("pane");
      setTabs((prev) =>
        prev.map((tab) => {
          if (tab.tabId !== activeTab.tabId) return tab;
          return {
            ...tab,
            layout: replaceLeafWithSplit(tab.layout, tab.activePaneId, newPaneId, direction),
            activePaneId: newPaneId,
            panes: {
              ...tab.panes,
              [newPaneId]: {
                paneId: newPaneId,
                sessionId: created.sessionId,
                shell: created.shell,
                cwd: created.cwd,
                exited: false,
                exitCode: null,
              },
            },
          };
        })
      );
    },
    [activeTab, createNewTab, preferences.defaultShell, preferences.defaultWorkingDir]
  );

  const closePane = useCallback(
    async (tabId: string, paneId: string) => {
      const tab = tabs.find((t) => t.tabId === tabId);
      if (!tab) return;
      const pane = tab.panes[paneId];
      if (!pane) return;

      if (Object.keys(tab.panes).length <= 1) {
        await closeTab(tabId);
        return;
      }

      await closeTerminalSession(pane.sessionId).catch(() => {});

      setTabs((prev) =>
        prev.map((t) => {
          if (t.tabId !== tabId) return t;
          const nextLayout = removeLeafFromLayout(t.layout, paneId);
          if (!nextLayout) return t;
          const nextPanes = { ...t.panes };
          delete nextPanes[paneId];
          const nextActivePane =
            t.activePaneId === paneId ? findFirstLeafId(nextLayout) : t.activePaneId;
          return {
            ...t,
            layout: nextLayout,
            panes: nextPanes,
            activePaneId: nextActivePane,
          };
        })
      );
    },
    [tabs, closeTab]
  );

  const reopenPane = useCallback(
    async (tabId: string, paneId: string) => {
      const tab = tabs.find((t) => t.tabId === tabId);
      const oldPane = tab?.panes[paneId];
      if (!tab || !oldPane) return;

      await closeTerminalSession(oldPane.sessionId).catch(() => {});
      const created = await createTerminalSession({
        shell: oldPane.shell || preferences.defaultShell || undefined,
        cwd: oldPane.cwd || preferences.defaultWorkingDir || undefined,
        cols: 80,
        rows: 24,
      });

      setTabs((prev) =>
        prev.map((t) => {
          if (t.tabId !== tabId) return t;
          return {
            ...t,
            panes: {
              ...t.panes,
              [paneId]: {
                paneId,
                sessionId: created.sessionId,
                shell: created.shell,
                cwd: created.cwd,
                exited: false,
                exitCode: null,
              },
            },
          };
        })
      );
    },
    [tabs, preferences.defaultShell, preferences.defaultWorkingDir]
  );

  const switchTabRelative = useCallback(
    (delta: number) => {
      if (tabs.length <= 1 || !activeTabId) return;
      const idx = tabs.findIndex((t) => t.tabId === activeTabId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + tabs.length) % tabs.length;
      setActiveTabId(tabs[nextIdx].tabId);
    },
    [tabs, activeTabId]
  );

  useKeyboardShortcuts({
    onNewTab: () => createNewTab(),
    onCloseTab: () => {
      if (activeTabId) closeTab(activeTabId);
    },
    onPrevTab: () => switchTabRelative(-1),
    onNextTab: () => switchTabRelative(1),
    onZoomIn: () =>
      updatePreferences({
        ...preferences,
        fontSize: Math.min(32, preferences.fontSize + 1),
      }),
    onZoomOut: () =>
      updatePreferences({
        ...preferences,
        fontSize: Math.max(9, preferences.fontSize - 1),
      }),
    onZoomReset: () => updatePreferences({ ...preferences, fontSize: 14 }),
    onOpenSearch: () => setSearchOpen(true),
  });

  return (
    <div className="app-shell">
      <Sidebar
        username={systemInfo?.username ?? "USER"}
        tabs={tabs}
        activeTabId={activeTabId}
        activePane={activePane}
        visible={preferences.sidebarVisible}
        width={preferences.sidebarWidth}
        theme={preferences.sidebarTheme}
        onToggleVisible={() =>
          updatePreferences({
            ...preferences,
            sidebarVisible: !preferences.sidebarVisible,
          })
        }
        onNewSession={() => createNewTab()}
        onSplitHorizontal={() => splitActivePane("horizontal")}
        onSplitVertical={() => splitActivePane("vertical")}
        onSelectTab={setActiveTabId}
        onCloseTab={closeTab}
        onRenameTab={renameTab}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="main-area">
        <WindowHeader title={activeTab?.title ?? "Terminal"} />

        <main className="workspace">
          <SearchBar
            open={searchOpen}
            query={searchQuery}
            onChangeQuery={setSearchQuery}
            onFindNext={() =>
              setSearchTrigger((s) => ({ direction: "next", seq: s.seq + 1 }))
            }
            onFindPrev={() =>
              setSearchTrigger((s) => ({ direction: "prev", seq: s.seq + 1 }))
            }
            onClose={() => {
              setSearchOpen(false);
              setSearchQuery("");
            }}
          />

          {tabs.length === 0 ? (
            <div className="empty-workspace">
              <p>No active terminal sessions.</p>
              <button className="empty-workspace-btn" onClick={() => createNewTab()}>
                New Terminal Session
              </button>
            </div>
          ) : (
            tabs.map((tab) => {
              const isTabActive = tab.tabId === activeTabId;
              return (
                <div
                  key={tab.tabId}
                  className={`tab-pane-container ${isTabActive ? "" : "hidden"}`}
                >
                  <SplitLayout
                    node={tab.layout}
                    panes={tab.panes}
                    activePaneId={tab.activePaneId}
                    isTabActive={isTabActive}
                    preferences={preferences}
                    searchQuery={searchQuery}
                    searchTrigger={searchTrigger}
                    onFocusPane={(paneId) =>
                      setTabs((prev) =>
                        prev.map((t) =>
                          t.tabId === tab.tabId ? { ...t, activePaneId: paneId } : t
                        )
                      )
                    }
                    onResizeSplit={(splitId, ratio) =>
                      setTabs((prev) =>
                        prev.map((t) =>
                          t.tabId === tab.tabId
                            ? { ...t, layout: updateSplitRatio(t.layout, splitId, ratio) }
                            : t
                        )
                      )
                    }
                    onReopenPane={(paneId) => reopenPane(tab.tabId, paneId)}
                    onClosePane={(paneId) => closePane(tab.tabId, paneId)}
                    onOpenSearch={() => setSearchOpen(true)}
                  />
                </div>
              );
            })
          )}
        </main>
      </div>

      <SettingsModal
        open={settingsOpen}
        preferences={preferences}
        systemInfo={systemInfo}
        onUpdate={updatePreferences}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};

export default App;
