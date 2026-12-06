// ============================================================================
// File Name: settingsscript.ts
// Purpose: Client-side event listeners and IPC controller for Settings webview.
// ============================================================================

import { getSettingsPreviewScript } from './settingspreview';

/**
 * Returns JavaScript string for settings interactivity, directory management, and theme choice.
 */
export function getSettingsScript(): string {
    return `
        const vscode = acquireVsCodeApi();

        let currentDirectories = [];
        let currentTheme = 'dark';
        let currentPresetName = 'Dark Theme';
        let customColors = {
            background: '#121012',
            foreground: '#C7BEAF',
            accent: '#FF2A4D'
        };

        ${getSettingsPreviewScript()}

        function syncColorInputs(colorElId, textElId) {
            const colorEl = document.getElementById(colorElId);
            const textEl = document.getElementById(textElId);

            colorEl.addEventListener('input', (e) => {
                textEl.value = e.target.value.toUpperCase();
                readCustomInputsAndUpdate();
            });

            textEl.addEventListener('input', (e) => {
                let val = e.target.value.trim();
                if (!val.startsWith('#') && (val.length === 3 || val.length === 6)) {
                    val = '#' + val;
                }
                if (/^#[0-9A-Fa-f]{3}$/.test(val)) {
                    const expanded = '#' + val[1] + val[1] + val[2] + val[2] + val[3] + val[3];
                    colorEl.value = expanded;
                } else if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                    colorEl.value = val;
                }
                readCustomInputsAndUpdate();
            });
        }

        function readCustomInputsAndUpdate() {
            const bg = document.getElementById('text-bg').value;
            const fg = document.getElementById('text-fg').value;
            const accent = document.getElementById('text-accent').value;

            customColors = {
                background: bg,
                foreground: fg,
                accent: accent
            };

            currentTheme = 'custom';
            currentPresetName = null;

            // Unset active from all preset chips, activate custom theme chip
            document.querySelectorAll('#preset-chips .preset-chip').forEach(c => c.classList.remove('active'));
            const customBtn = document.getElementById('btn-custom-theme');
            if (customBtn) customBtn.classList.add('active');

            updateThemePreviewAndStyles('custom', customColors, null);
        }

        syncColorInputs('color-bg', 'text-bg');
        syncColorInputs('color-fg', 'text-fg');
        syncColorInputs('color-accent', 'text-accent');

        // Preconfigured Presets click listener (includes Dark, Light, and Popular Presets)
        document.querySelectorAll('#preset-chips .preset-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const name = chip.getAttribute('data-name');
                const themeId = chip.getAttribute('data-theme-id');
                const bg = chip.getAttribute('data-bg');
                const fg = chip.getAttribute('data-fg');
                const accent = chip.getAttribute('data-accent');

                currentPresetName = name;
                currentTheme = themeId;

                // Highlight active preset chip
                document.querySelectorAll('#preset-chips .preset-chip').forEach(c => c.classList.remove('active'));
                const customBtn = document.getElementById('btn-custom-theme');
                if (customBtn) customBtn.classList.remove('active');
                chip.classList.add('active');

                if (themeId === 'dark') {
                    updateThemePreviewAndStyles('dark');
                    vscode.postMessage({ command: 'saveTheme', theme: 'dark' });
                } else if (themeId === 'light') {
                    updateThemePreviewAndStyles('light');
                    vscode.postMessage({ command: 'saveTheme', theme: 'light' });
                } else {
                    customColors = {
                        background: bg,
                        foreground: fg,
                        accent: accent
                    };

                    document.getElementById('color-bg').value = bg;
                    document.getElementById('text-bg').value = bg;
                    document.getElementById('color-fg').value = fg;
                    document.getElementById('text-fg').value = fg;
                    document.getElementById('color-accent').value = accent;
                    document.getElementById('text-accent').value = accent;

                    updateThemePreviewAndStyles('custom', customColors, name);
                    vscode.postMessage({
                        command: 'saveTheme',
                        theme: 'custom',
                        customColors: customColors
                    });
                }
            });
        });

        // Custom Theme Button
        const btnCustomTheme = document.getElementById('btn-custom-theme');
        if (btnCustomTheme) {
            btnCustomTheme.addEventListener('click', () => {
                currentTheme = 'custom';
                currentPresetName = null;

                document.querySelectorAll('#preset-chips .preset-chip').forEach(c => c.classList.remove('active'));
                btnCustomTheme.classList.add('active');

                // Expand custom form
                const customForm = document.getElementById('custom-form');
                const btnApply = document.getElementById('btn-apply-custom');
                const btnCustomize = document.getElementById('btn-customize-shades');
                if (customForm) customForm.classList.add('visible');
                if (btnApply) btnApply.style.display = 'inline-flex';
                if (btnCustomize) btnCustomize.classList.add('active');

                updateThemePreviewAndStyles('custom', customColors, null);
                vscode.postMessage({
                    command: 'saveTheme',
                    theme: 'custom',
                    customColors: customColors
                });
            });
        }

        // Customize Base Shades Toggle Button
        const btnCustomizeShades = document.getElementById('btn-customize-shades');
        if (btnCustomizeShades) {
            btnCustomizeShades.addEventListener('click', () => {
                const customForm = document.getElementById('custom-form');
                const btnApply = document.getElementById('btn-apply-custom');
                const isVisible = customForm.classList.contains('visible');

                if (isVisible) {
                    customForm.classList.remove('visible');
                    btnCustomizeShades.classList.remove('active');
                    if (btnApply) btnApply.style.display = 'none';
                } else {
                    customForm.classList.add('visible');
                    btnCustomizeShades.classList.add('active');
                    if (btnApply) btnApply.style.display = 'inline-flex';

                    // Ensure custom theme is selected when opening customization
                    currentTheme = 'custom';
                    document.querySelectorAll('#preset-chips .preset-chip').forEach(c => c.classList.remove('active'));
                    if (btnCustomTheme) btnCustomTheme.classList.add('active');
                    updateThemePreviewAndStyles('custom', customColors, currentPresetName);
                }
            });
        }

        // Apply Custom Theme Button
        const btnApplyCustom = document.getElementById('btn-apply-custom');
        if (btnApplyCustom) {
            btnApplyCustom.addEventListener('click', () => {
                readCustomInputsAndUpdate();
                vscode.postMessage({
                    command: 'saveTheme',
                    theme: 'custom',
                    customColors: customColors
                });
            });
        }

        // Render Directory List
        function renderDirectories() {
            const listEl = document.getElementById('dir-list');
            const countPill = document.getElementById('dir-count-pill');
            countPill.textContent = currentDirectories.length + (currentDirectories.length === 1 ? ' folder' : ' folders');

            if (currentDirectories.length === 0) {
                listEl.innerHTML = '<div class="dir-empty">No directories configured. Click "+ Add Directory..." to monitor folders.</div>';
                return;
            }

            listEl.innerHTML = currentDirectories.map(dir => {
                return '<div class="dir-item">' +
                    '<span class="dir-path" title="' + dir + '">' + dir + '</span>' +
                    '<button class="btn-remove" data-remove-path="' + dir + '">Remove</button>' +
                '</div>';
            }).join('');
        }

        // Delegate Directory Removal with Optimistic UI Update
        document.getElementById('dir-list').addEventListener('click', (e) => {
            const btn = e.target.closest('[data-remove-path]');
            if (btn) {
                const p = btn.getAttribute('data-remove-path');
                if (p) {
                    currentDirectories = currentDirectories.filter(d => d !== p);
                    renderDirectories();
                    vscode.postMessage({ command: 'removeDirectory', dirPath: p });
                }
            }
        });

        // Add Directory Button
        document.getElementById('btn-add-dir').addEventListener('click', () => {
            vscode.postMessage({ command: 'addDirectory' });
        });

        // Rescan Button
        document.getElementById('btn-rescan').addEventListener('click', () => {
            const btn = document.getElementById('btn-rescan');
            btn.textContent = '↻ Rescanning...';
            vscode.postMessage({ command: 'rescan' });
        });

        // Message Listener from Extension Host
        window.addEventListener('message', (event) => {
            const msg = event.data;
            if (!msg || !msg.command) return;

            if (msg.command === 'stateUpdate') {
                currentDirectories = msg.directories || [];
                renderDirectories();

                const btnRescan = document.getElementById('btn-rescan');
                if (btnRescan) {
                    btnRescan.textContent = '↻ Rescan All';
                }

                if (msg.customTheme) {
                    customColors = msg.customTheme;
                    document.getElementById('color-bg').value = customColors.background;
                    document.getElementById('text-bg').value = customColors.background;
                    document.getElementById('color-fg').value = customColors.foreground;
                    document.getElementById('text-fg').value = customColors.foreground;
                    document.getElementById('color-accent').value = customColors.accent;
                    document.getElementById('text-accent').value = customColors.accent;
                }

                if (msg.theme) {
                    currentTheme = msg.theme;
                    document.querySelectorAll('#preset-chips .preset-chip').forEach(c => c.classList.remove('active'));
                    if (btnCustomTheme) btnCustomTheme.classList.remove('active');

                    if (msg.theme === 'dark') {
                        const darkChip = document.querySelector('#preset-chips [data-name="Dark Theme"]');
                        if (darkChip) darkChip.classList.add('active');
                        updateThemePreviewAndStyles('dark');
                    } else if (msg.theme === 'light') {
                        const lightChip = document.querySelector('#preset-chips [data-name="Light Theme"]');
                        if (lightChip) lightChip.classList.add('active');
                        updateThemePreviewAndStyles('light');
                    } else {
                        let matchedChip = null;
                        document.querySelectorAll('#preset-chips .preset-chip').forEach(c => {
                            const cBg = (c.getAttribute('data-bg') || '').toUpperCase();
                            const cFg = (c.getAttribute('data-fg') || '').toUpperCase();
                            const cAccent = (c.getAttribute('data-accent') || '').toUpperCase();
                            if (cBg === (customColors.background || '').toUpperCase() &&
                                cFg === (customColors.foreground || '').toUpperCase() &&
                                cAccent === (customColors.accent || '').toUpperCase()) {
                                matchedChip = c;
                            }
                        });

                        if (matchedChip) {
                            matchedChip.classList.add('active');
                            currentPresetName = matchedChip.getAttribute('data-name');
                            updateThemePreviewAndStyles('custom', customColors, currentPresetName);
                        } else {
                            if (btnCustomTheme) btnCustomTheme.classList.add('active');
                            updateThemePreviewAndStyles('custom', customColors, null);
                        }
                    }
                }
            }
        });

        // Ask for Initial State
        vscode.postMessage({ command: 'getInitialState' });
    `;
}
