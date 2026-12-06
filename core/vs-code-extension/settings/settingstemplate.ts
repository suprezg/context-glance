// ============================================================================
// File Name: settingstemplate.ts
// Purpose: HTML skeleton generator for the Context Glance Settings webview panel.
// ============================================================================

import * as vscode from 'vscode';
import { getSettingsStyles } from './settingsstyles';
import { getSettingsScript } from './settingsscript';

export interface SettingsTemplateOptions {
    interFontUri?: vscode.Uri;
    emojiFontUri?: vscode.Uri;
}

/**
 * Builds the complete HTML page string for Context Glance settings.
 */
export function buildSettingsHtml(options?: SettingsTemplateOptions): string {
    const styles = getSettingsStyles({
        interFontUri: options?.interFontUri ? options.interFontUri.toString() : undefined,
        emojiFontUri: options?.emojiFontUri ? options.emojiFontUri.toString() : undefined
    });
    const script = getSettingsScript();

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Context Glance Settings</title>
    <style>
${styles}
    </style>
</head>
<body data-theme="dark">
    <h1>Context Glance: Settings</h1>

    <!-- 1. DIRECTORY CONFIGURATION -->
    <h2>
        <span>Documentation Directories</span>
        <span id="dir-count-pill" class="info-pill">0 folders</span>
    </h2>
    <div class="subtitle">Folders monitored and indexed for BM25 and fuzzy search retrieval.</div>

    <div id="dir-list" class="dir-list">
        <div class="dir-empty">Loading configured directories...</div>
    </div>

    <div class="btn-group">
        <button id="btn-add-dir" class="btn-primary">+ Add Directory...</button>
        <button id="btn-rescan">↻ Rescan All</button>
    </div>

    <hr class="section-divider" />

    <!-- 2. THEME CONFIGURATION -->
    <h2>Theme & Palette</h2>
    <div class="subtitle">Select a preconfigured preset or customize base shades.</div>

    <!-- Preconfigured Presets (Includes Dark, Light, and Popular Presets) -->
    <div class="presets-section">
        <div class="presets-title">Preconfigured Presets:</div>
        <div id="preset-chips" class="preset-chips">
            <button type="button" class="preset-chip active" data-name="Dark Theme" data-theme-id="dark" data-bg="#121012" data-fg="#C7BEAF" data-accent="#FF2A4D">
                <span class="preset-dot" style="background:#121012; border-color:#FF2A4D;"></span> Dark Theme
            </button>
            <button type="button" class="preset-chip" data-name="Light Theme" data-theme-id="light" data-bg="#F6EFE2" data-fg="#2E2A27" data-accent="#A81A32">
                <span class="preset-dot" style="background:#F6EFE2; border-color:#A81A32;"></span> Light Theme
            </button>
            <button type="button" class="preset-chip" data-name="Catppuccin" data-theme-id="custom" data-bg="#1E1E2E" data-fg="#CDD6F4" data-accent="#F38BA8">
                <span class="preset-dot" style="background:#1E1E2E; border-color:#F38BA8;"></span> Catppuccin
            </button>
            <button type="button" class="preset-chip" data-name="Nord" data-theme-id="custom" data-bg="#2E3440" data-fg="#D8DEE9" data-accent="#88C0D0">
                <span class="preset-dot" style="background:#2E3440; border-color:#88C0D0;"></span> Nord
            </button>
            <button type="button" class="preset-chip" data-name="Dracula" data-theme-id="custom" data-bg="#282A36" data-fg="#F8F8F2" data-accent="#BD93F9">
                <span class="preset-dot" style="background:#282A36; border-color:#BD93F9;"></span> Dracula
            </button>
            <button type="button" class="preset-chip" data-name="Tokyo Night" data-theme-id="custom" data-bg="#1A1B26" data-fg="#A9B1D6" data-accent="#7AA2F7">
                <span class="preset-dot" style="background:#1A1B26; border-color:#7AA2F7;"></span> Tokyo Night
            </button>
            <button type="button" class="preset-chip" data-name="Gruvbox" data-theme-id="custom" data-bg="#282828" data-fg="#EBDBB2" data-accent="#FE8019">
                <span class="preset-dot" style="background:#282828; border-color:#FE8019;"></span> Gruvbox
            </button>
            <button type="button" class="preset-chip" data-name="GitHub Dark" data-theme-id="custom" data-bg="#0D1117" data-fg="#C9D1D9" data-accent="#58A6FF">
                <span class="preset-dot" style="background:#0D1117; border-color:#58A6FF;"></span> GitHub Dark
            </button>
            <button type="button" class="preset-chip" data-name="GitHub Light" data-theme-id="custom" data-bg="#FFFFFF" data-fg="#24292F" data-accent="#0969DA">
                <span class="preset-dot" style="background:#FFFFFF; border-color:#0969DA;"></span> GitHub Light
            </button>
            <button type="button" class="preset-chip" data-name="Solarized Light" data-theme-id="custom" data-bg="#FDF6E3" data-fg="#657B83" data-accent="#268BD2">
                <span class="preset-dot" style="background:#FDF6E3; border-color:#268BD2;"></span> Solarized Light
            </button>
        </div>
    </div>

    <!-- Custom Theme Area (Below Presets, with buttons grouped together) -->
    <div class="custom-theme-section">
        <div class="custom-actions-bar">
            <button type="button" id="btn-custom-theme" class="preset-chip custom-theme-chip" data-name="Custom Theme" data-theme-id="custom">
                <span class="preset-dot" id="custom-dot" style="background:var(--code-bg); border-color:var(--theme-red);"></span>
                <span>Custom Theme</span>
            </button>
            <button type="button" id="btn-customize-shades" class="btn-customize">
                Customize Base Shades
            </button>
            <button type="button" id="btn-apply-custom" class="btn-primary" style="display: none;">
                Save & Apply Custom Theme
            </button>
        </div>

        <!-- Custom Color Inputs Form (Expandable/Collapsible) -->
        <div id="custom-form" class="custom-form">
            <div class="form-row">
                <label class="color-picker-wrapper" for="color-bg">
                    <input id="color-bg" type="color" value="#121012" title="Click to choose Background Color">
                    <span class="color-label">Background Color</span>
                </label>
                <input id="text-bg" type="text" value="#121012" maxlength="7" spellcheck="false" placeholder="#121012">
            </div>
            <div class="form-row">
                <label class="color-picker-wrapper" for="color-fg">
                    <input id="color-fg" type="color" value="#C7BEAF" title="Click to choose Foreground / Text Color">
                    <span class="color-label">Foreground / Text Color</span>
                </label>
                <input id="text-fg" type="text" value="#C7BEAF" maxlength="7" spellcheck="false" placeholder="#C7BEAF">
            </div>
            <div class="form-row">
                <label class="color-picker-wrapper" for="color-accent">
                    <input id="color-accent" type="color" value="#FF2A4D" title="Click to choose Accent Color">
                    <span class="color-label">Accent Color</span>
                </label>
                <input id="text-accent" type="text" value="#FF2A4D" maxlength="7" spellcheck="false" placeholder="#FF2A4D">
            </div>
        </div>
    </div>

    <!-- Live Preview Box (Always Open/Visible for all of them) -->
    <div class="preview-container">
        <div class="preview-title-bar">
            <span class="preview-title-tag">Live Preview</span>
            <span id="preview-badge" class="info-pill">Dark</span>
        </div>
        <div id="preview-box" class="preview-box">
            <div id="preview-accent" class="preview-accent-line"></div>
            <div id="preview-header" class="preview-header">Dark Theme Preview</div>
            <div id="preview-body" class="preview-body">Demonstrates typography, 2D contrast hierarchy, and calculated borders.</div>
            <div id="preview-active-block" class="preview-active-block">
                <span id="preview-active-bar" class="preview-active-bar"></span>
                <span>Active content block with 2D left accent indicator</span>
            </div>
            <div id="preview-code" class="preview-code">const glance = new ContextGlance();</div>
        </div>
    </div>

    <script>
${script}
    </script>
</body>
</html>`;
}
