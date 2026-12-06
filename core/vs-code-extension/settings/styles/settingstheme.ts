// ============================================================================
// File Name: settingstheme.ts
// Purpose: CSS styles for presets, custom theme inputs, and the live preview box.
// ============================================================================

import { SINGLE_MONO_FONT_FAMILY } from '../../tab/tabstyles';

/**
 * Returns CSS styles for presets, color pickers, and live preview container.
 */
export function getSettingsThemeStyles(): string {
    return `
        /* --- PRECONFIGURED PRESETS --- */
        .presets-section {
            margin-top: 14px;
            margin-bottom: 16px;
        }

        .presets-title {
            font-size: 11px;
            color: var(--hints-color);
            margin-bottom: 8px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 600;
        }

        .preset-chips {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(135px, 1fr));
            gap: 6px;
        }

        .preset-chip {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 7px 9px;
            font-size: 11.5px;
            background: var(--code-bg);
            border: 1px solid var(--border-color);
            color: var(--text-color);
            cursor: pointer;
            transition: all 0.1s ease;
            text-align: left;
            border-radius: 0;
            user-select: none;
        }

        .preset-chip:hover {
            border-color: var(--theme-red);
            color: var(--header-color);
        }

        .preset-chip.active {
            border-color: var(--theme-red);
            background: rgba(255, 42, 77, 0.08);
            color: var(--header-color);
            font-weight: 600;
        }

        body[data-theme="light"] .preset-chip.active {
            background: rgba(168, 26, 50, 0.08);
        }

        .preset-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            border: 1.5px solid transparent;
            flex-shrink: 0;
            display: inline-block;
        }

        /* --- CUSTOM THEME SECTION (TOGETHER WITH BUTTONS) --- */
        .custom-theme-section {
            margin-top: 16px;
            margin-bottom: 16px;
            border: 1px solid var(--border-color);
            background: var(--code-bg);
            padding: 12px;
        }

        .custom-actions-bar {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
        }

        .custom-theme-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            font-size: 11.5px;
            background: var(--bg-color);
            border: 1px solid var(--border-color);
            color: var(--text-color);
            cursor: pointer;
            border-radius: 0;
        }

        .custom-theme-chip:hover {
            border-color: var(--theme-red);
            color: var(--header-color);
        }

        .custom-theme-chip.active {
            border-color: var(--theme-red);
            background: rgba(255, 42, 77, 0.08);
            color: var(--header-color);
            font-weight: 600;
        }

        body[data-theme="light"] .custom-theme-chip.active {
            background: rgba(168, 26, 50, 0.08);
        }

        .btn-customize {
            padding: 6px 12px;
            font-size: 11.5px;
            background: transparent;
            border: 1px solid var(--border-color);
            color: var(--header-color);
            cursor: pointer;
            border-radius: 0;
        }

        .btn-customize:hover {
            border-color: var(--theme-red);
            color: var(--theme-red);
        }

        .btn-customize.active {
            border-color: var(--theme-red);
            background: rgba(255, 42, 77, 0.06);
            color: var(--theme-red);
        }

        body[data-theme="light"] .btn-customize.active {
            background: rgba(168, 26, 50, 0.06);
        }

        /* --- CUSTOM FORM PICKERS --- */
        .custom-form {
            margin-top: 12px;
            padding-top: 12px;
            border-top: 1px solid var(--border-color);
            display: none;
        }

        .custom-form.visible {
            display: block;
        }

        .form-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 10px;
            font-size: 12px;
        }

        .color-picker-wrapper {
            display: flex;
            align-items: center;
            gap: 10px;
            cursor: pointer;
            user-select: none;
            flex: 1;
        }

        .color-label {
            color: var(--header-color);
            font-size: 12px;
            font-weight: 500;
        }

        input[type="color"] {
            -webkit-appearance: none;
            border: 1px solid var(--border-color);
            width: 30px;
            height: 26px;
            padding: 0;
            background: transparent;
            cursor: pointer;
            flex-shrink: 0;
            outline: none;
        }

        input[type="color"]::-webkit-color-swatch-wrapper {
            padding: 0;
        }

        input[type="color"]::-webkit-color-swatch {
            border: none;
        }

        input[type="color"]:hover {
            border-color: var(--theme-red);
        }

        input[type="text"] {
            border: 1px solid var(--border-color);
            background: var(--bg-color);
            color: var(--header-color);
            padding: 4px 8px;
            font-family: ${SINGLE_MONO_FONT_FAMILY};
            font-size: 11.5px;
            width: 82px;
            text-transform: uppercase;
            text-align: center;
        }

        input[type="text"]:focus {
            border-color: var(--theme-red);
            outline: none;
        }

        /* --- LIVE PREVIEW BOX (ALWAYS VISIBLE FOR ALL) --- */
        .preview-container {
            margin-top: 18px;
            margin-bottom: 24px;
        }

        .preview-title-bar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 6px;
        }

        .preview-title-tag {
            font-size: 11px;
            color: var(--hints-color);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 600;
        }

        .preview-box {
            border: 1px solid var(--border-color);
            padding: 14px;
            background: var(--code-bg);
            transition: all 0.15s ease;
        }

        .preview-accent-line {
            height: 2px;
            margin-bottom: 8px;
            background-color: var(--theme-red);
        }

        .preview-header {
            font-weight: 600;
            font-size: 13px;
            margin-bottom: 6px;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 4px;
            color: var(--header-color);
        }

        .preview-body {
            font-size: 12px;
            margin-bottom: 10px;
            line-height: 1.4;
            color: var(--text-color);
        }

        .preview-active-block {
            position: relative;
            padding: 6px 10px 6px 12px;
            margin-bottom: 10px;
            font-size: 11.5px;
            background: rgba(255, 42, 77, 0.08);
            color: var(--header-color);
            border-radius: 0;
        }

        .preview-active-bar {
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 3px;
            background-color: var(--theme-red);
        }

        .preview-code {
            padding: 8px 10px;
            font-family: ${SINGLE_MONO_FONT_FAMILY};
            font-size: 11px;
            border: 1px solid var(--border-color);
            background: var(--code-bg);
            color: var(--text-color);
        }

        .section-divider {
            border: none;
            border-top: 1px solid var(--border-color);
            margin: 24px 0;
        }

        .info-pill {
            display: inline-block;
            font-size: 10px;
            border: 1px solid var(--border-color);
            padding: 1px 6px;
            color: var(--hints-color);
            font-family: ${SINGLE_MONO_FONT_FAMILY};
        }

        .glance-emoji {
            font-family: "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", "Twemoji Mozilla", sans-serif !important;
            font-style: normal !important;
            font-weight: normal !important;
            font-variant-emoji: emoji !important;
            display: inline-block;
            vertical-align: -0.12em;
            line-height: 1;
        }
    `;
}
