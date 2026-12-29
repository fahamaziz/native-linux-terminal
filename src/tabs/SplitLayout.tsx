import React, { useRef } from "react";
import { LayoutNode, PaneState, Preferences } from "../types";
import { TerminalPane } from "../terminal/TerminalPane";

interface SplitLayoutProps {
  node: LayoutNode;
  panes: Record<string, PaneState>;
  activePaneId: string;
  isTabActive: boolean;
  preferences: Preferences;
  searchQuery: string;
  searchTrigger: { direction: "next" | "prev"; seq: number };
  onFocusPane: (paneId: string) => void;
  onResizeSplit: (splitId: string, ratio: number) => void;
  onReopenPane: (paneId: string) => void;
  onClosePane: (paneId: string) => void;
  onOpenSearch: () => void;
}

export const SplitLayout: React.FC<SplitLayoutProps> = ({
  node,
  panes,
  activePaneId,
  isTabActive,
  preferences,
  searchQuery,
  searchTrigger,
  onFocusPane,
  onResizeSplit,
  onReopenPane,
  onClosePane,
  onOpenSearch,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  if (node.type === "leaf") {
    const pane = panes[node.paneId];
    if (!pane) return null;
    return (
      <TerminalPane
        pane={pane}
        isFocused={activePaneId === pane.paneId}
        isTabActive={isTabActive}
        preferences={preferences}
        searchQuery={searchQuery}
        searchTrigger={searchTrigger}
        onFocus={() => onFocusPane(pane.paneId)}
        onReopenPane={onReopenPane}
        onClosePane={onClosePane}
        onOpenSearch={onOpenSearch}
      />
    );
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const isHorizontal = node.direction === "horizontal";

    const onMouseMove = (moveEvent: MouseEvent) => {
      const rawRatio = isHorizontal
        ? (moveEvent.clientX - rect.left) / rect.width
        : (moveEvent.clientY - rect.top) / rect.height;
      const clamped = Math.min(0.88, Math.max(0.12, rawRatio));
      onResizeSplit(node.id, clamped);
    };

    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div ref={containerRef} className={`split-container ${node.direction}`}>
      <div className="split-child" style={{ flex: node.ratio }}>
        <SplitLayout
          node={node.first}
          panes={panes}
          activePaneId={activePaneId}
          isTabActive={isTabActive}
          preferences={preferences}
          searchQuery={searchQuery}
          searchTrigger={searchTrigger}
          onFocusPane={onFocusPane}
          onResizeSplit={onResizeSplit}
          onReopenPane={onReopenPane}
          onClosePane={onClosePane}
          onOpenSearch={onOpenSearch}
        />
      </div>
      <div
        className={`split-resizer ${node.direction}`}
        onMouseDown={handleMouseDown}
        title="Drag to resize pane"
      />
      <div className="split-child" style={{ flex: 1 - node.ratio }}>
        <SplitLayout
          node={node.second}
          panes={panes}
          activePaneId={activePaneId}
          isTabActive={isTabActive}
          preferences={preferences}
          searchQuery={searchQuery}
          searchTrigger={searchTrigger}
          onFocusPane={onFocusPane}
          onResizeSplit={onResizeSplit}
          onReopenPane={onReopenPane}
          onClosePane={onClosePane}
          onOpenSearch={onOpenSearch}
        />
      </div>
    </div>
  );
};
