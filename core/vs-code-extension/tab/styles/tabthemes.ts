// ============================================================================
// File Name: tabthemes.ts
// Purpose: CSS custom property definitions, offline font-faces, and theme palettes.
// ============================================================================

import { ThemePalette } from '../../settings/themecalculator';

/**
 * Single custom font stack used across Context Glance with offline color emoji support.
 * Does NOT rely on VS Code's injected fonts which suppress emoji presentation.
 */
export const SINGLE_FONT_FAMILY = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif, "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji"';
export const SINGLE_MONO_FONT_FAMILY = '"JetBrains Mono", "Fira Code", "Cascadia Code", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace, "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji"';

export interface TabFontOptions {
    interFontUri?: string;
    emojiFontUri?: string;
}

/**
 * Generates the CSS rules for :root, offline @font-face declarations, and theme palettes.
 */
export function getThemeStyles(
    customPalette: ThemePalette,
    fontSize: number = 13.5,
    fontOptions?: TabFontOptions
): string {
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
            --cg-font-family: ${SINGLE_FONT_FAMILY};
            --cg-mono-font-family: ${SINGLE_MONO_FONT_FAMILY};
            --cg-font-size: ${fontSize}px;
        }

        /* DARK THEME */
        body[data-theme="dark"], body:not([data-theme="light"]):not([data-theme="custom"]) {
            --bg-color: #121012;
            --text-color: #C7BEAF;
            --header-color: #F6EFE2;
            --code-bg: #181518;
            --border-color: #282228;
            --toast-bg: #F6EFE2;
            --toast-text: #121012;
            --status-bg: #0f0d0f;
            --hints-color: #7d756d;
            --hints-key: #e6dfd5;
            --inline-code-color: #e06c75;
            --active-block-bg: rgba(255, 42, 77, 0.06);
            --link-color: #4a9eff;
            --modal-bg: #141214;
            --modal-input-bg: #1a171a;
            --search-item-hover: rgba(255, 255, 255, 0.03);
            --search-badge-bg: transparent;
            --search-badge-text: #FF2A4D;
        }

        /* LIGHT THEME */
        body[data-theme="light"] {
            --bg-color: #F6EFE2;
            --text-color: #2E2A27;
            --header-color: #121012;
            --code-bg: #EDE5D7;
            --border-color: #D8CFBF;
            --toast-bg: #121012;
            --toast-text: #F6EFE2;
            --status-bg: #EDE5D7;
            --hints-color: #6e665f;
            --hints-key: #121012;
            --inline-code-color: #A81A32;
            --active-block-bg: rgba(255, 42, 77, 0.06);
            --link-color: #0b66c3;
            --modal-bg: #FAF5EB;
            --modal-input-bg: #EDE5D7;
            --search-item-hover: rgba(0, 0, 0, 0.03);
            --search-badge-bg: transparent;
            --search-badge-text: #A81A32;
            --theme-red: #A81A32;
        }

        /* CUSTOM THEME */
        body[data-theme="custom"] {
            --bg-color: ${customPalette.bgColor};
            --text-color: ${customPalette.textColor};
            --header-color: ${customPalette.headerColor};
            --code-bg: ${customPalette.codeBg};
            --border-color: ${customPalette.borderColor};
            --toast-bg: ${customPalette.toastBg};
            --toast-text: ${customPalette.toastText};
            --status-bg: ${customPalette.statusBg};
            --hints-color: ${customPalette.hintsColor};
            --hints-key: ${customPalette.hintsKey};
            --inline-code-color: ${customPalette.inlineCodeColor};
            --active-block-bg: ${customPalette.activeBlockBg};
            --link-color: ${customPalette.linkColor};
            --modal-bg: ${customPalette.modalBg};
            --modal-input-bg: ${customPalette.modalInputBg};
            --search-item-hover: ${customPalette.searchItemHover};
            --search-badge-bg: ${customPalette.searchBadgeBg};
            --search-badge-text: ${customPalette.searchBadgeText};
            --theme-red: ${customPalette.themeRed};
        }
    `;
}
