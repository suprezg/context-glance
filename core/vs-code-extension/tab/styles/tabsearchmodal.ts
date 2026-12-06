// ============================================================================
// File Name: tabsearchmodal.ts
// Purpose: CSS styles for Notion-style search modal and too-small viewport overlay.
// ============================================================================

/**
 * Returns CSS styles for search modal and too-small viewport warning overlay.
 */
export function getSearchModalStyles(): string {
    return `
        /* --- MINIMAL 2D SEARCH MODAL (Scales with --cg-font-size) --- */
        .search-modal-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.6);
            display: none;
            justify-content: center;
            align-items: flex-start;
            padding-top: 10vh;
            z-index: 5000;
        }

        .search-modal-backdrop.open {
            display: flex;
        }

        .search-modal {
            width: 90%;
            max-width: 620px;
            max-height: 80vh;
            background-color: var(--modal-bg);
            border: 1px solid var(--border-color);
            border-radius: 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            animation: modalIn 0.1s ease-out;
            font-size: var(--cg-font-size, 13.5px);
        }

        @keyframes modalIn {
            from { opacity: 0; transform: translateY(-8px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .search-input-wrapper {
            padding: 10px 14px;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            gap: 10px;
            background: var(--modal-input-bg);
        }

        .search-input {
            flex: 1;
            border: none;
            outline: none;
            background: transparent;
            font-family: inherit;
            font-size: 1em;
            color: var(--header-color);
        }

        .search-input::placeholder {
            color: var(--hints-color);
        }

        .shortcut-tag {
            font-size: 0.75em;
            padding: 1px 5px;
            border: 1px solid var(--border-color);
            border-radius: 0;
            background: transparent;
            color: var(--hints-color);
            font-family: var(--cg-mono-font-family);
        }

        .search-results-list {
            overflow-y: auto;
            max-height: 48vh;
            padding: 0;
        }

        .search-result-item {
            padding: 8px 12px;
            border-radius: 0;
            cursor: pointer;
            border-left: 2px solid transparent;
            border-bottom: 1px solid var(--border-color);
            transition: background 0.08s ease;
        }

        .search-result-item:last-child {
            border-bottom: none;
        }

        .search-result-item:hover {
            background: var(--search-item-hover);
        }

        .search-result-item.selected {
            background: var(--active-block-bg);
            border-left-color: var(--theme-red);
        }

        .search-item-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-weight: 600;
            font-size: 0.95em;
            color: var(--header-color);
        }

        .search-badge {
            font-size: 0.78em;
            font-weight: 500;
            padding: 1px 5px;
            border: 1px solid var(--border-color);
            border-radius: 0;
            background: var(--search-badge-bg);
            color: var(--search-badge-text);
            font-family: var(--cg-mono-font-family);
        }

        .search-snippet {
            font-size: 0.88em;
            color: var(--text-color);
            margin-top: 4px;
            line-height: 1.4;
            opacity: 0.85;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .search-modal-footer {
            padding: 6px 12px;
            border-top: 1px solid var(--border-color);
            display: flex;
            gap: 14px;
            font-size: 0.8em;
            color: var(--hints-color);
            background: var(--modal-input-bg);
            font-family: var(--cg-mono-font-family);
        }

        .search-modal-footer span {
            display: inline-flex;
            align-items: center;
            gap: 3px;
        }

        .search-modal-footer kbd {
            background: transparent;
            border: 1px solid var(--border-color);
            padding: 0 4px;
            border-radius: 0;
            color: var(--hints-key);
        }

        .search-empty {
            padding: 24px;
            text-align: center;
            color: var(--hints-color);
            font-size: 0.95em;
        }

        /* Too Small Overlay */
        .too-small-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-color: var(--bg-color);
            display: none;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 20px;
            z-index: 9999;
        }

        .too-small-title {
            font-size: 13.5px;
            font-weight: 600;
            color: var(--header-color);
            margin-bottom: 6px;
        }

        .too-small-sub {
            font-size: 11.5px;
            color: var(--hints-color);
            font-family: var(--cg-mono-font-family);
        }

        .too-small-sub kbd {
            background: var(--code-bg);
            border: 1px solid var(--border-color);
            padding: 1px 5px;
            border-radius: 0;
            color: var(--theme-red);
            font-weight: 600;
        }
    `;
}
