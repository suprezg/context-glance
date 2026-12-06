// ============================================================================
// File Name: tabfindwidget.ts
// Purpose: CSS styles for in-page find bar and highlight matches.
// ============================================================================

/**
 * Returns CSS styles for the in-page find widget and glowing highlight matches.
 */
export function getFindWidgetStyles(): string {
    return `
        /* --- IN-PAGE FIND WIDGET (Scales with --cg-font-size) --- */
        .find-widget {
            position: fixed;
            top: 40px;
            right: 24px;
            display: flex;
            align-items: center;
            gap: 4px;
            background-color: var(--modal-bg);
            border: 1px solid var(--border-color);
            padding: 4px 6px;
            z-index: 1000;
            font-family: var(--cg-mono-font-family);
            box-shadow: none;
            font-size: var(--cg-font-size, 13.5px);
        }

        .find-input-wrapper {
            position: relative;
            display: flex;
            align-items: center;
        }

        .find-input {
            width: 190px;
            height: calc(1.5em + 6px);
            background-color: var(--modal-input-bg);
            color: var(--text-color);
            border: 1px solid var(--border-color);
            padding: 2px 50px 2px 8px;
            font-size: 0.9em;
            font-family: inherit;
            outline: none;
            border-radius: 0;
            box-sizing: border-box;
        }

        .find-input:focus {
            border-color: var(--theme-red);
        }

        .find-counter {
            position: absolute;
            right: 6px;
            font-size: 0.82em;
            color: var(--hints-color);
            pointer-events: none;
            user-select: none;
        }

        .find-nav-buttons {
            display: flex;
            align-items: center;
            gap: 2px;
        }

        .find-btn {
            width: calc(1.5em + 6px);
            height: calc(1.5em + 6px);
            display: flex;
            align-items: center;
            justify-content: center;
            background: transparent;
            color: var(--text-color);
            border: 1px solid transparent;
            cursor: pointer;
            padding: 0;
            border-radius: 0;
            font-size: 0.9em;
            transition: background-color 0.1s ease, border-color 0.1s ease;
        }

        .find-btn:hover {
            background-color: var(--search-item-hover);
            border-color: var(--border-color);
            color: var(--header-color);
        }

        .find-btn.find-close-btn:hover {
            color: var(--theme-red);
        }

        /* --- IN-PAGE SEARCH HIGHLIGHTS --- */
        .glance-find-match {
            background-color: rgba(255, 42, 77, 0.30) !important;
            background-color: color-mix(in srgb, var(--theme-red) 30%, transparent) !important;
            color: inherit !important;
            border-bottom: 1.5px solid var(--theme-red) !important;
            border-radius: 1px;
            padding: 0 1px;
        }

        .glance-find-match.glance-find-active {
            background-color: var(--theme-red) !important;
            color: #ffffff !important;
            border-bottom: none !important;
            box-shadow: 0 0 10px var(--theme-red), 0 0 4px rgba(255, 255, 255, 0.9) !important;
            outline: 1px solid var(--theme-red);
            border-radius: 2px;
            font-weight: 600;
        }
    `;
}
