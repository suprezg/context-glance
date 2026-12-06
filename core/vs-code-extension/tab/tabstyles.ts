// ============================================================================
// File Name: tabstyles.ts
// Purpose: Aggregated CSS stylesheet generator for Context Glance 2D tab viewport.
// ============================================================================

import { ThemePalette } from '../settings/themecalculator';
import { getThemeStyles, SINGLE_FONT_FAMILY, SINGLE_MONO_FONT_FAMILY, TabFontOptions } from './styles/tabthemes';
import { getLayoutStyles } from './styles/tablayout';
import { getContentStyles } from './styles/tabcontent';
import { getModalStyles } from './styles/tabmodals';

export { SINGLE_FONT_FAMILY, SINGLE_MONO_FONT_FAMILY, TabFontOptions } from './styles/tabthemes';

/**
 * Builds the complete CSS stylesheet for the Webview documentation tab.
 */
export function buildTabStyles(
    customPalette: ThemePalette,
    fontSize: number = 13.5,
    fontOptions?: TabFontOptions
): string {
    return [
        getThemeStyles(customPalette, fontSize, fontOptions),
        getLayoutStyles(),
        getContentStyles(),
        getModalStyles()
    ].join('\n');
}
