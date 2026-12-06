// ============================================================================
// File Name: settingsstyles.ts
// Purpose: Aggregated CSS stylesheet generator for Context Glance Settings webview.
// ============================================================================

import { getSettingsBaseStyles, SettingsFontOptions } from './styles/settingsbase';
import { getSettingsThemeStyles } from './styles/settingstheme';

export { getSettingsBaseStyles, SettingsFontOptions } from './styles/settingsbase';
export { getSettingsThemeStyles } from './styles/settingstheme';

/**
 * Returns complete CSS styling rules for the Settings webview panel.
 */
export function getSettingsStyles(fontOptions?: SettingsFontOptions): string {
    return [
        getSettingsBaseStyles(fontOptions),
        getSettingsThemeStyles()
    ].join('\n');
}
