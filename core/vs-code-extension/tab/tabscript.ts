// ============================================================================
// File Name: tabscript.ts
// Purpose: Aggregated client-side runtime script generator for in-tab navigation.
// ============================================================================

import { getTabStateScript } from './client/tabstate';
import { getBlockNavScript } from './client/blocknav';
import { getListTraversalScript } from './client/listtraversal';
import { getSearchModalScript } from './client/searchmodal';
import { getTabUtilsScript } from './client/tabutils';
import { getFindWidgetScript } from './client/findwidget';
import { getTabEventsScript } from './client/tabevents';

export interface TabScriptOptions {
    theme: string;
    isLightMode?: boolean;
    safeTitle: string;
    initialBlockIndex: number;
    hasInitialDoc: boolean;
    autoSearch: boolean;
    initialQuery: string;
}

/**
 * Builds the complete client-side runtime script for the Webview documentation tab.
 */
export function buildTabScript(options: TabScriptOptions): string {
    const escapedQuery = options.initialQuery.replace(/["\\]/g, '\\$&');

    return [
        getTabStateScript({
            theme: options.theme,
            isLightMode: options.isLightMode ?? (options.theme === 'light'),
            safeTitle: options.safeTitle,
            initialBlockIndex: options.initialBlockIndex,
            hasInitialDoc: options.hasInitialDoc
        }),
        getTabUtilsScript(),
        getBlockNavScript({
            autoSearch: options.autoSearch,
            escapedQuery,
            initialBlockIndex: options.initialBlockIndex
        }),
        getListTraversalScript(),
        getSearchModalScript(),
        getFindWidgetScript(),
        getTabEventsScript()
    ].join('\n');
}
