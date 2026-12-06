// ============================================================================
// File Name: tablayout.ts
// Purpose: Base CSS resets, tab bar, status bar, and toast notification styles.
// ============================================================================

/**
 * Returns CSS styles for general resets, the sticky top tab bar, the bottom status bar, and toast notices.
 */
export function getLayoutStyles(): string {
    return `
        * {
            box-sizing: border-box;
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
        }

        /* DISABLE ALL SCROLLBARS */
        *::-webkit-scrollbar {
            width: 0 !important;
            height: 0 !important;
            display: none !important;
        }

        html, body, div, pre, code, .top-tab-bar, .markdown-container, .search-results-list, .help-modal-body {
            scrollbar-width: none !important;
            -ms-overflow-style: none !important;
        }

        body {
            font-family: var(--cg-font-family);
            font-size: var(--cg-font-size, 13.5px);
            line-height: 1.6;
            color: var(--text-color);
            background-color: var(--bg-color);
            margin: 0;
            padding: 0;
            outline: none;
            user-select: none;
            transition: none;
            font-variant-emoji: emoji;
        }

        body:focus {
            outline: none;
        }

        /* --- STICKY TOP TAB BAR (Clean 2D Flat Tabs, Fixed Height & Size) --- */
        .top-tab-bar {
            position: sticky;
            top: 0;
            left: 0;
            right: 0;
            height: 32px !important;
            font-size: 11.5px !important;
            background-color: var(--status-bg);
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: stretch;
            gap: 0;
            padding: 0;
            overflow-x: auto;
            z-index: 1000;
            user-select: none;
        }

        .tab-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 0 12px;
            height: 100%;
            background-color: transparent;
            border: none;
            border-right: 1px solid var(--border-color);
            border-bottom: 2px solid transparent;
            border-radius: 0;
            font-size: 11.5px !important;
            font-family: var(--cg-mono-font-family);
            color: var(--hints-color);
            cursor: pointer;
            white-space: nowrap;
            transition: color 0.1s ease, border-color 0.1s ease;
        }

        .tab-chip:hover {
            color: var(--text-color);
            background-color: var(--active-block-bg);
        }

        .tab-chip.active {
            background-color: var(--bg-color);
            border-bottom: 2px solid var(--theme-red);
            color: var(--header-color);
            font-weight: 600;
        }

        .tab-title {
            max-width: 180px;
            overflow: hidden;
            text-overflow: ellipsis;
            font-size: 11.5px !important;
        }

        .tab-close {
            font-size: 13px !important;
            line-height: 1;
            color: var(--hints-color);
            padding: 1px 3px;
            margin-left: 2px;
            opacity: 0.6;
            transition: opacity 0.1s ease, color 0.1s ease;
        }

        .tab-close:hover {
            opacity: 1;
            color: var(--theme-red);
        }

        /* --- SLIM 2D STATUS BAR (Fixed Height & Size, Untouched by Content Zoom) --- */
        .vim-status-bar {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            height: 25px !important;
            background-color: var(--status-bg);
            border-top: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 12px;
            font-family: var(--cg-mono-font-family);
            font-size: 11px !important;
            z-index: 1000;
            user-select: none;
        }

        .block-badge {
            font-weight: 600;
            letter-spacing: 0.5px;
            color: var(--theme-red);
            font-size: 11px !important;
            text-transform: uppercase;
        }

        .help-pill {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            color: var(--hints-color);
            cursor: pointer;
            font-size: 11px !important;
            font-weight: 500;
            transition: color 0.1s ease;
        }

        .help-pill:hover {
            color: var(--theme-red);
        }

        .help-pill kbd {
            background: transparent;
            border: 1px solid var(--border-color);
            padding: 0 4px;
            border-radius: 0;
            color: var(--hints-key);
            font-weight: 600;
            font-size: 10px !important;
        }

        /* --- MINIMAL 2D TOAST --- */
        .toast {
            position: fixed;
            top: 42px;
            right: 16px;
            background-color: var(--toast-bg);
            color: var(--toast-text);
            border: 1px solid var(--border-color);
            border-left: 3px solid var(--theme-red);
            padding: 6px 12px;
            font-size: 11px;
            font-family: var(--cg-mono-font-family);
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.15s ease, transform 0.15s ease;
            transform: translateY(-4px);
            z-index: 9999;
        }

        .toast.show {
            opacity: 1;
            transform: translateY(0);
        }
    `;
}
