import React, { useEffect, useRef } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";

interface SearchBarProps {
  open: boolean;
  query: string;
  onChangeQuery: (q: string) => void;
  onFindNext: () => void;
  onFindPrev: () => void;
  onClose: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  open,
  query,
  onChangeQuery,
  onFindNext,
  onFindPrev,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="search-bar">
      <input
        ref={inputRef}
        className="search-input"
        placeholder="Find in terminal..."
        value={query}
        onChange={(e) => onChangeQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (e.shiftKey) onFindPrev();
            else onFindNext();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}
      />
      <button className="header-action-btn" onClick={onFindPrev} title="Previous match">
        <ChevronUp size={15} />
      </button>
      <button className="header-action-btn" onClick={onFindNext} title="Next match">
        <ChevronDown size={15} />
      </button>
      <button className="header-action-btn" onClick={onClose} title="Close search">
        <X size={15} />
      </button>
    </div>
  );
};
