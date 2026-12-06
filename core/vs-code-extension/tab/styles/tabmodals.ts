// ============================================================================
// File Name: tabmodals.ts
// Purpose: Aggregated modal dialog styles combining search, help, and find widget.
// ============================================================================

import { getSearchModalStyles } from './tabsearchmodal';
import { getHelpModalStyles } from './tabhelpmodal';
import { getFindWidgetStyles } from './tabfindwidget';

export { getSearchModalStyles } from './tabsearchmodal';
export { getHelpModalStyles } from './tabhelpmodal';
export { getFindWidgetStyles } from './tabfindwidget';

/**
 * Returns aggregated CSS styles for modals, overlays, and the find widget.
 */
export function getModalStyles(): string {
    return [
        getSearchModalStyles(),
        getHelpModalStyles(),
        getFindWidgetStyles()
    ].join('\n');
}
