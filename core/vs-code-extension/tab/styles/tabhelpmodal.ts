// ============================================================================
// File Name: tabhelpmodal.ts
// Purpose: CSS styles for in-tab keyboard shortcuts and navigation Help modal.
// ============================================================================

/**
 * Returns CSS styles for the help modal overlay and shortcut key grid.
 */
export function getHelpModalStyles(): string {
    return `
        /* --- MINIMAL 2D HELP MODAL (Scales with --cg-font-size) --- */
        .help-modal-backdrop {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0, 0, 0, 0.6);
            display: none;
            justify-content: center;
            align-items: center;
            z-index: 5500;
        }

        .help-modal-backdrop.open {
            display: flex;
        }

        .help-modal {
            width: 90%;
            max-width: 500px;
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

        .help-modal-header {
            padding: 10px 14px;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-weight: 600;
            font-size: 0.95em;
            color: var(--header-color);
            background: var(--modal-input-bg);
        }

        .help-modal-body {
            padding: 12px 14px;
            overflow-y: auto;
        }

        .help-grid {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }

        .help-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 0.9em;
            color: var(--text-color);
            padding: 4px 0;
            border-bottom: 1px solid var(--border-color);
        }

        .help-row:last-child {
            border-bottom: none;
        }

        .help-row kbd {
            background: transparent;
            border: 1px solid var(--border-color);
            padding: 1px 5px;
            border-radius: 0;
            color: var(--theme-red);
            font-weight: 600;
            font-family: var(--cg-mono-font-family);
            font-size: 0.85em;
        }

        .help-modal-footer {
            padding: 6px 14px;
            border-top: 1px solid var(--border-color);
            background: var(--modal-input-bg);
            font-size: 0.8em;
            color: var(--hints-color);
            font-family: var(--cg-mono-font-family);
        }
    `;
}
