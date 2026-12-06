// ============================================================================
// File Name: settingsbase.ts
// Purpose: Base CSS styles, directory list, and button styling for Settings panel.
// ============================================================================

import { SINGLE_FONT_FAMILY, SINGLE_MONO_FONT_FAMILY } from '../../tab/tabstyles';

export interface SettingsFontOptions {
    interFontUri?: string;
    emojiFontUri?: string;
}

/**
 * Returns CSS styles for resets, typography, directory lists, and action buttons.
 */
export function getSettingsBaseStyles(fontOptions?: SettingsFontOptions): string {
    const fontFaces = fontOptions ? `
        ${fontOptions.interFontUri ? `
        @font-face {
            font-family: 'Inter';
            font-style: normal;
            font-weight: 100 900;
            font-display: swap;
            src: url('${fontOptions.interFontUri}') format('woff2');
        }` : ''}
        ${fontOptions.emojiFontUri ? `
        @font-face {
            font-family: 'Noto Color Emoji';
            font-style: normal;
            font-weight: 400;
            font-display: swap;
            src: url('${fontOptions.emojiFontUri}') format('truetype');
        }` : ''}
    ` : '';

    return `
        ${fontFaces}

        :root {
            --theme-red: #FF2A4D;
            --bg-color: #121012;
            --text-color: #C7BEAF;
            --header-color: #F6EFE2;
            --code-bg: #181518;
            --border-color: #282228;
            --hints-color: #7d756d;
        }

        body[data-theme="light"] {
            --theme-red: #A81A32;
            --bg-color: #F6EFE2;
            --text-color: #2E2A27;
            --header-color: #121012;
            --code-bg: #EDE5D7;
            --border-color: #D8CFBF;
            --hints-color: #6e665f;
        }

        * {
            box-sizing: border-box;
            box-shadow: none !important;
            text-shadow: none !important;
            filter: none !important;
        }

        body {
            font-family: ${SINGLE_FONT_FAMILY};
            font-size: var(--vscode-font-size, 13px);
            line-height: 1.5;
            color: var(--text-color);
            background-color: var(--bg-color);
            margin: 0;
            padding: 20px 24px 60px 24px;
            user-select: none;
            transition: background-color 0.15s ease, color 0.15s ease;
            font-variant-emoji: emoji;
        }

        h1, h2, h3 {
            color: var(--header-color);
            font-weight: 600;
            margin-top: 0;
        }

        h1 {
            font-size: 1.4rem;
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 8px;
            margin-bottom: 16px;
            letter-spacing: 0.3px;
        }

        h2 {
            font-size: 1.15rem;
            margin-top: 24px;
            margin-bottom: 6px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }

        .subtitle {
            font-size: 11.5px;
            color: var(--hints-color);
            margin-bottom: 14px;
        }

        /* --- DIRECTORIES SECTION --- */
        .dir-list {
            border: 1px solid var(--border-color);
            margin-bottom: 14px;
            background: var(--code-bg);
        }

        .dir-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 8px 12px;
            border-bottom: 1px solid var(--border-color);
            font-size: 12px;
            font-family: ${SINGLE_MONO_FONT_FAMILY};
        }

        .dir-item:last-child {
            border-bottom: none;
        }

        .dir-path {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            color: var(--header-color);
            flex: 1;
            margin-right: 12px;
        }

        .dir-empty {
            padding: 16px;
            text-align: center;
            color: var(--hints-color);
            font-size: 12px;
        }

        /* --- BUTTONS --- */
        .btn-group {
            display: flex;
            gap: 8px;
            margin-bottom: 24px;
        }

        button {
            background-color: transparent;
            color: var(--header-color);
            border: 1px solid var(--border-color);
            padding: 6px 12px;
            font-size: 12px;
            font-family: inherit;
            cursor: pointer;
            transition: border-color 0.1s ease, color 0.1s ease, background-color 0.1s ease;
        }

        button:hover {
            border-color: var(--theme-red);
            color: var(--theme-red);
        }

        button.btn-primary {
            background-color: var(--theme-red);
            color: #ffffff;
            border-color: var(--theme-red);
            font-weight: 600;
        }

        button.btn-primary:hover {
            opacity: 0.9;
            color: #ffffff;
        }

        button.btn-remove {
            color: #e06c75;
            border: 1px solid transparent;
            padding: 2px 8px;
            font-size: 11px;
        }

        button.btn-remove:hover {
            border-color: #e06c75;
            background-color: rgba(224, 108, 117, 0.08);
        }
    `;
}
