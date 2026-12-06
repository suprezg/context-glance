// ============================================================================
// File Name: tabview.test.ts
// Purpose: Unit tests validating tab view HTML templates, styles, and find widget.
// ============================================================================

import * as assert from 'assert';
import { calculateThemePalette } from '../settings/themecalculator';
import { buildTabHtml } from '../tab/tabtemplate';
import { buildTabStyles } from '../tab/tabstyles';
import { buildTabScript } from '../tab/tabscript';

/**
 * Executes unit test suite for tab view subsystem.
 */
export async function runTabViewTests(): Promise<void> {
    console.log('----------------------------------------------------');
    console.log('Testing Tab View Subsystem & In-Page Find');
    console.log('----------------------------------------------------');

    const palette = calculateThemePalette({
        background: '#121012',
        foreground: '#C7BEAF',
        accent: '#FF2A4D'
    });

    // Test 1: Active block styling has zero layout shift and visible left indicator
    const styles = buildTabStyles(palette);
    assert.ok(styles.includes('.glance-active-block'), 'Styles must define .glance-active-block');
    assert.ok(styles.includes('.glance-active-block::before'), 'Must use ::before pseudo-element for left accent bar');
    assert.ok(styles.includes('left: -14px;'), 'Must place left accent bar spaced left to the block');
    assert.ok(styles.includes('li.glance-active-block::before'), 'Must style active list item indicator');
    assert.ok(styles.includes('left: -28px;'), 'Must offset active list item indicator to avoid overlapping bullet and numbers');
    assert.ok(styles.includes('padding-left: 30px;'), 'Must give list adequate padding-left');
    assert.ok(styles.includes('--cg-font-family'), 'Styles must define --cg-font-family');
    assert.ok(styles.includes('Noto Color Emoji'), 'Font stack must include Noto Color Emoji fallback');
    assert.ok(styles.includes('Apple Color Emoji'), 'Font stack must include Apple Color Emoji fallback');
    assert.ok(styles.includes('Segoe UI Emoji'), 'Font stack must include Segoe UI Emoji fallback');
    assert.ok(styles.includes('.top-tab-bar {\n            position: sticky;\n            top: 0;\n            left: 0;\n            right: 0;\n            height: 32px !important;\n            font-size: 11.5px !important;'), 'Top tab bar must have fixed height and font size');
    assert.ok(styles.includes('height: 25px !important;\n            background-color: var(--status-bg);\n            border-top: 1px solid var(--border-color);\n            display: flex;\n            align-items: center;\n            justify-content: space-between;\n            padding: 0 12px;\n            font-family: var(--cg-mono-font-family);\n            font-size: 11px !important;'), 'Vim status bar must have fixed height and use custom mono font');
    assert.ok(!styles.includes('var(--vscode-font-family'), 'Must not rely on VS Code injected font family');
    assert.ok(!styles.includes('var(--vscode-editor-font-family'), 'Must not rely on VS Code injected editor font family');
    assert.ok(styles.includes('.code-block-wrapper.glance-active-block pre.shiki'), 'Must highlight active code block border');
    assert.ok(styles.includes('pre.shiki code'), 'Must reset VS Code default code background inside pre.shiki blocks');
    assert.ok(styles.includes('background-color: transparent !important;'), 'Code inside pre must have transparent background so it does not look selected');
    assert.ok(!styles.includes('margin-left: -12px'), 'Must not have -12px margin shift causing popping');
    assert.ok(!styles.includes('padding-left: 10px !important'), 'Must not override padding causing layout shift');
    assert.ok(styles.includes('padding: 24px 32px 60vh 32px;'), 'Must have 60vh bottom padding to allow all blocks to scroll to top position');
    console.log('✓ .glance-active-block uses non-merging ::before left accent bar, clears list markers, and includes color emoji font fallbacks.');

    // Test 2: In-Page Find widget styles
    assert.ok(styles.includes('.find-widget'), 'Styles must define .find-widget');
    assert.ok(styles.includes('.glance-find-match'), 'Styles must define .glance-find-match');
    assert.ok(styles.includes('.glance-find-match.glance-find-active'), 'Styles must define active match glow state');
    assert.ok(styles.includes('box-shadow: 0 0 10px var(--theme-red)'), 'Active find match must have distinctive accent glow');
    console.log('✓ In-Page Find styles and glowing active match verified.');

    // Test 3: HTML template embeds find widget and help modal shortcut
    const html = buildTabHtml({
        renderedBody: '<p>Sample content</p>',
        theme: 'dark',
        palette,
        initialBlockIndex: 0,
        title: 'Test Doc',
        hasInitialDoc: true,
        autoSearch: false,
        initialQuery: ''
    });

    assert.ok(html.includes('id="find-widget"'), 'HTML must contain #find-widget element');
    assert.ok(html.includes('id="find-input"'), 'HTML must contain #find-input field');
    assert.ok(html.includes('id="find-counter"'), 'HTML must contain #find-counter element');
    assert.ok(html.includes('id="find-prev-btn"'), 'HTML must contain #find-prev-btn');
    assert.ok(html.includes('id="find-next-btn"'), 'HTML must contain #find-next-btn');
    assert.ok(html.includes('Find in Current Document'), 'Help modal must list in-page find');
    assert.ok(html.includes('<kbd>f</kbd>'), 'Help modal must document f shortcut');
    assert.ok(html.includes('Scroll View Down / Up'), 'Help modal must list viewport scroll');
    assert.ok(html.includes('<kbd>↓</kbd> / <kbd>↑</kbd>'), 'Help modal must bind arrows to viewport scroll');
    assert.ok(html.includes('Toggle Details / List Traversal'), 'Help modal must document Space for details and list traversal');
    console.log('✓ Tab HTML template properly structures in-page find widget and help entries.');

    // Test 4: Tab script includes in-page find functions
    const script = buildTabScript({
        theme: 'dark',
        safeTitle: 'Test Doc',
        initialBlockIndex: 0,
        hasInitialDoc: true,
        autoSearch: false,
        initialQuery: ''
    });

    assert.ok(script.includes('function openFindWidget()'), 'Script must define openFindWidget');
    assert.ok(script.includes('function closeFindWidget()'), 'Script must define closeFindWidget');
    assert.ok(script.includes('function performInPageFind('), 'Script must define performInPageFind');
    assert.ok(script.includes('function findNext()'), 'Script must define findNext');
    assert.ok(script.includes('function findPrev()'), 'Script must define findPrev');
    assert.ok(script.includes("e.key === 'f' || e.key === 'F'"), 'Script must bind f shortcut');
    assert.ok(script.includes('targetScrollTop = Math.max(0, blockDocTop - (window.innerHeight / 2));'), 'Must center top edge of last block');
    assert.ok(script.includes('targetScrollTop = Math.max(0, blockDocTop - (topBarHeight + 50));'), 'Must calculate targetScrollTop keeping block near top');
    assert.ok(script.includes("behavior: instant ? 'auto' : 'smooth'"), 'Must support smooth scroll on block transitions');
    console.log('✓ Tab script provides complete in-page find logic, smooth scrolling, and centered last block.');

    // Test 5: Arrow Keys Viewport Scrolling vs j/k block navigation
    assert.ok(script.includes("const isScrollDown = e.key === 'ArrowDown';"), 'Must define isScrollDown for ArrowDown');
    assert.ok(script.includes("const isScrollUp = e.key === 'ArrowUp';"), 'Must define isScrollUp for ArrowUp');
    assert.ok(script.includes("const isNextBlock = e.key === 'j' || e.key === 'J';"), 'isNextBlock must be exclusively j/J');
    assert.ok(script.includes("const isPrevBlock = e.key === 'k' || e.key === 'K';"), 'isPrevBlock must be exclusively k/K');
    assert.ok(script.includes("window.scrollBy({ top: 80, behavior: 'smooth' });"), 'ArrowDown must smoothly scroll viewport down');
    assert.ok(script.includes("window.scrollBy({ top: -80, behavior: 'smooth' });"), 'ArrowUp must smoothly scroll viewport up');
    console.log('✓ Arrow keys dedicated to viewport scrolling and disconnected from j/k block navigation.');

    // Test 6: List Traversal, Nested Code/Math jumping, and Auto-closing
    assert.ok(script.includes('function isElementVisibleInLists('), 'Script must define isElementVisibleInLists');
    assert.ok(script.includes('function collapseListBlock('), 'Script must define collapseListBlock');
    assert.ok(script.includes('function handleSpaceToggle()'), 'Script must define handleSpaceToggle');
    assert.ok(script.includes('function closeExitedContainers('), 'Script must define closeExitedContainers');
    assert.ok(script.includes('function navigateCodeMathBlock('), 'Script must define navigateCodeMathBlock');
    assert.ok(script.includes("block.matches('li')"), 'Script must recognize li points in getBlockType');
    assert.ok(script.includes("readableType = 'Point';"), 'Badge must show Point for list items');
    assert.ok(script.includes("curr.dataset.autoOpened = 'true';"), 'Auto-opened details must be tagged with data-auto-opened');
    assert.ok(script.includes("curr.dataset.autoExpanded = 'true';"), 'Auto-expanded lists must be tagged with data-auto-expanded');
    assert.ok(script.includes("details.open = false;\n                    delete details.dataset.autoOpened;"), 'Must close auto-opened details when exited');
    assert.ok(script.includes("listEl.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));"), 'Must strip active block indicator from items when collapsing list');
    assert.ok(script.includes("container.querySelectorAll('.glance-active-block').forEach(b => b.classList.remove('glance-active-block'));"), 'Must clear all active indicators in document before setting new active block');
    console.log('✓ List traversal, nested code/math jump, and auto-close verified.');

    // Test 7: Native VS Code Zoom unhindered, custom +/- removed, and color emoji presentation
    assert.ok(!script.includes('function setFontSize('), 'Custom setFontSize must be removed to allow native VS Code zoom');
    assert.ok(!script.includes("isIncreaseFont"), 'isIncreaseFont must be removed');
    assert.ok(!script.includes("isDecreaseFont"), 'isDecreaseFont must be removed');
    assert.ok(!html.includes('Increase / Decrease Font Size'), 'Help modal must not document custom font zoom');
    assert.ok(!html.includes('<kbd>+</kbd> / <kbd>-</kbd>'), 'Help modal must not display +/- shortcuts');
    assert.ok(!script.includes("case 'setFontFamily':"), 'Script must not include setFontFamily message handler');
    assert.ok(styles.includes('font-variant-emoji: emoji;'), 'Styles must declare font-variant-emoji: emoji for color emoji rendering');
    assert.ok(styles.includes('.glance-emoji'), 'Styles must define .glance-emoji class');
    assert.ok(styles.includes('Noto Color Emoji'), 'Font fallback stack must prioritize Noto Color Emoji');
    console.log('✓ Native VS Code zoom unhindered, custom +/- removed, and color emoji presentation verified.');

    // Test 8: 100% Offline Font Bundling and zero external Google Font requests
    assert.ok(!html.includes('fonts.googleapis.com'), 'HTML must NOT call external Google Fonts over network');
    assert.ok(!styles.includes('fonts.googleapis.com'), 'Styles must NOT @import external Google Fonts');
    const offlineStyles = buildTabStyles(palette, 13.5, {
        interFontUri: 'vscode-webview-resource://assets/fonts/Inter.woff2',
        emojiFontUri: 'vscode-webview-resource://assets/fonts/NotoColorEmoji.ttf'
    });
    assert.ok(offlineStyles.includes("@font-face {\n            font-family: 'Inter';"), 'Must declare offline @font-face for Inter');
    assert.ok(offlineStyles.includes("vscode-webview-resource://assets/fonts/Inter.woff2"), 'Inter @font-face must point to bundled URI');
    assert.ok(offlineStyles.includes("@font-face {\n            font-family: 'Noto Color Emoji';"), 'Must declare offline @font-face for Noto Color Emoji');
    assert.ok(offlineStyles.includes("vscode-webview-resource://assets/fonts/NotoColorEmoji.ttf"), 'Noto Color Emoji @font-face must point to bundled URI');
    console.log('✓ 100% offline font asset bundling and local @font-face loading verified.');

    // Test 9: Dual-theme Shiki switching & custom light/dark code block styling
    assert.ok(styles.includes('var(--shiki-dark)'), 'Styles must switch Shiki tokens using --shiki-dark in dark mode');
    assert.ok(styles.includes('color: var(--text-color) !important;'), 'Code blocks must use theme --text-color foreground');
    assert.ok(html.includes('data-theme-mode="dark"'), 'Dark theme HTML must set data-theme-mode="dark"');
    const lightPalette = calculateThemePalette({ background: '#FDF6E3', foreground: '#657B83', accent: '#268BD2' });
    const customLightHtml = buildTabHtml({
        renderedBody: '<p>Light</p>',
        theme: 'custom',
        palette: lightPalette,
        initialBlockIndex: 0,
        title: 'Light Custom',
        hasInitialDoc: true,
        autoSearch: false,
        initialQuery: ''
    });
    assert.ok(customLightHtml.includes('data-theme-mode="light"'), 'Light custom palette must set data-theme-mode="light"');
    assert.ok(script.includes("setAttribute('data-theme-mode'"), 'Theme listener must update data-theme-mode dynamically');
    console.log('✓ Theme-aware code block background, foreground, and Shiki dual-theme switching verified.');

    console.log('✓ All Tab View tests passed successfully!\n');
}

if (require.main === module) {
    runTabViewTests().catch((err) => {
        console.error('Tab View Tests Failed:', err);
        process.exit(1);
    });
}
