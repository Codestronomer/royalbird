'use client';

import { useEffect, useRef } from 'react';

interface ShortcutsHelpProps {
  onClose: () => void;
}

const ROWS: Array<[string, string]> = [
  ['← → ↑ ↓ Space', 'Turn the page'],
  ['Home / End', 'First or last page'],
  ['F', 'Fullscreen'],
  ['T', 'View mode: single, double, continuous'],
  ['M', 'Thumbnails'],
  ['C', 'Controls'],
  ['Esc', 'Close panels'],
];

/**
 * Reader keyboard-shortcuts overlay (§7.17, §11). A dialog with a focus trap;
 * Esc closes and focus returns to whatever opened it.
 */
export default function ShortcutsHelp({ onClose }: ShortcutsHelpProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = panel.querySelectorAll<HTMLElement>(
      'button, [href], input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="rb-keys" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        tabIndex={-1}
        className="rb-keys__panel"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <h2 className="rb-title">Keyboard shortcuts</h2>
        <ul className="rb-keys__list">
          {ROWS.map(([keys, description]) => (
            <li key={keys} className="rb-keys__row">
              <span className="rb-keys__keys rb-num">{keys}</span>
              <span className="rb-keys__desc">{description}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="rb-btn rb-btn--secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
