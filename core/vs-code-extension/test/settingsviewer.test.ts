// ============================================================================
// File Name: settingsviewer.test.ts
// Purpose: Unit tests validating settings panel HTML, live theme preview, and presets.
// ============================================================================

import * as assert from 'assert';
import { buildSettingsHtml } from '../settings/settingstemplate';

/**
 * Executes unit test suite for settings viewer subsystem.
 */
export async function runSettingsViewerTests(): Promise<void> {
    console.log('----------------------------------------------------');
    console.log('Testing Settings Viewer, Presets & Live Theme Preview');
    console.log('----------------------------------------------------');

    const html = buildSettingsHtml();

    // Test 1: Directory controls & optimistic count pill
    assert.ok(html.includes('id="dir-list"'), 'HTML must contain #dir-list');
    assert.ok(html.includes('id="dir-count-pill"'), 'HTML must contain #dir-count-pill');
    assert.ok(html.includes('id="btn-add-dir"'), 'HTML must contain #btn-add-dir');
    assert.ok(html.includes('id="btn-rescan"'), 'HTML must contain #btn-rescan');
    console.log('✓ Directory controls and status pills present in settings HTML.');

    // Test 2: Preconfigured Presets includes Dark Theme and Light Theme
    assert.ok(html.includes('Preconfigured Presets:'), 'Must label section Preconfigured Presets');
    assert.ok(html.includes('data-name="Dark Theme"'), 'Dark Theme must be in Preconfigured Presets');
    assert.ok(html.includes('data-name="Light Theme"'), 'Light Theme must be in Preconfigured Presets');
    assert.ok(html.includes('data-theme-id="dark"'), 'Must have dark theme id');
    assert.ok(html.includes('data-theme-id="light"'), 'Must have light theme id');
    console.log('✓ Dark Theme and Light Theme placed inside Preconfigured Presets.');

    // Test 3: All 8 Popular Presets also present in Preconfigured Presets
    const expectedPresets = [
        'Dark Theme', 'Light Theme',
        'Catppuccin', 'Nord', 'Dracula', 'Tokyo Night',
        'Gruvbox', 'GitHub Dark', 'GitHub Light', 'Solarized Light'
    ];
    for (const preset of expectedPresets) {
        assert.ok(
            html.includes(`data-name="${preset}"`),
            `Preset ${preset} must be present in Preconfigured Presets`
        );
    }
    assert.ok(html.includes('id="preset-chips"'), 'Must define preset chips container');
    assert.ok(html.includes('class="preset-dot"'), 'Must define preset colored dot indicator');
    console.log('✓ All 10 preconfigured presets present with swatch dots and attributes.');

    // Test 4: Custom Theme section and buttons grouped together below presets
    assert.ok(html.includes('class="custom-theme-section"'), 'Must define custom theme section');
    assert.ok(html.includes('id="btn-custom-theme"'), 'Must have Custom Theme button');
    assert.ok(html.includes('id="btn-customize-shades"'), 'Must have Customize Base Shades button');
    assert.ok(html.includes('id="btn-apply-custom"'), 'Must have Save & Apply Custom Theme button');
    assert.ok(html.includes('class="custom-actions-bar"'), 'Must group custom buttons together');
    console.log('✓ Custom theme button, customize base shades button, and save button grouped together.');

    // Test 5: Live Theme Preview Box (Always Open/Visible with "Live Preview" title)
    assert.ok(html.includes('id="preview-box"'), 'Preview box must be present in HTML');
    assert.ok(html.includes('Live Preview'), 'Title must be named Live Preview');
    assert.ok(!html.includes('Live 2D Palette Preview'), 'Must remove "2D" from title');
    assert.ok(html.includes('id="preview-header"'), 'Preview box must have dynamic header');
    assert.ok(html.includes('id="preview-accent"'), 'Preview box must have accent line');
    assert.ok(html.includes('id="preview-active-block"'), 'Preview box must show active content block');
    assert.ok(html.includes('id="preview-active-bar"'), 'Preview box must show active indicator bar');
    assert.ok(html.includes('id="preview-code"'), 'Preview box must show code block preview');
    assert.ok(html.includes('id="preview-badge"'), 'Preview box must show theme/preset badge');
    console.log('✓ Live Preview Box present and titled "Live Preview" for all themes.');

    // Test 6: Quick Actions removed from settings tab
    assert.ok(!html.includes('Quick Actions'), 'Quick actions must be removed from settings');
    assert.ok(!html.includes('btn-open-tab'), 'Open Tab quick action button must be removed');
    console.log('✓ Quick Actions section removed from Settings tab.');

    // Test 7: Unclipped color pickers structure
    assert.ok(html.includes('class="color-picker-wrapper"'), 'Must define .color-picker-wrapper');
    assert.ok(html.includes('id="color-bg"'), 'Must have Background color picker input');
    assert.ok(html.includes('id="text-bg"'), 'Must have Background text input');
    assert.ok(html.includes('id="color-fg"'), 'Must have Foreground color picker input');
    assert.ok(html.includes('id="text-fg"'), 'Must have Foreground text input');
    assert.ok(html.includes('id="color-accent"'), 'Must have Accent color picker input');
    assert.ok(html.includes('id="text-accent"'), 'Must have Accent text input');
    console.log('✓ Unclipped custom color picker layout verified.');

    // Test 8: Light theme and self-theming CSS styles
    assert.ok(html.includes('body[data-theme="light"]'), 'Must include light theme styles for settings panel');
    assert.ok(html.includes('--theme-red: #A81A32;'), 'Light theme must define crimson accent');
    assert.ok(html.includes('function updateThemePreviewAndStyles('), 'Must define preview and self-theming updater');
    console.log('✓ Settings panel self-theming and dynamic palette styling verified.');

    // Test 9: Removal of font family options and enforcement of single custom font stack
    assert.ok(!html.includes('Typography & Font Family'), 'Settings must not include Typography & Font Family header');
    assert.ok(!html.includes('id="font-chips"'), 'Settings must remove font preset chips');
    assert.ok(!html.includes('id="input-custom-font"'), 'Settings must remove custom font input field');
    assert.ok(!html.includes('id="btn-apply-font"'), 'Settings must remove Apply Font button');
    assert.ok(!html.includes("vscode.postMessage({ command: 'saveFontFamily'"), 'Must not have saveFontFamily message dispatch');
    assert.ok(!html.includes('var(--vscode-font-family'), 'Settings must not use var(--vscode-font-family)');
    assert.ok(!html.includes('var(--vscode-editor-font-family'), 'Settings must not use var(--vscode-editor-font-family)');
    assert.ok(html.includes('Noto Color Emoji'), 'Settings font stack must include Noto Color Emoji');
    assert.ok(html.includes('Inter'), 'Settings font stack must include Inter');
    assert.ok(!html.includes('fonts.googleapis.com'), 'Settings HTML must NOT download fonts from fonts.googleapis.com');
    console.log('✓ Font options removed from Settings and single custom font stack verified.');

    console.log('✓ All Settings Viewer tests passed successfully!\n');
}

if (require.main === module) {
    runSettingsViewerTests().catch((err) => {
        console.error('Settings Viewer Tests Failed:', err);
        process.exit(1);
    });
}
