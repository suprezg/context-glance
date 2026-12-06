// ============================================================================
// File Name: tabevents.ts
// Purpose: Aggregated keyboard, resize, and IPC event listeners for Glance tab.
// ============================================================================

import { getTabMsgListenerScript } from './tabmsglistener';
import { getTabKeysScript } from './tabkeys';

export { getTabMsgListenerScript } from './tabmsglistener';
export { getTabKeysScript } from './tabkeys';

/**
 * Returns aggregated JavaScript string for tab messages, window resizing, and keyboard events.
 */
export function getTabEventsScript(): string {
    return [
        getTabMsgListenerScript(),
        getTabKeysScript()
    ].join('\n');
}
