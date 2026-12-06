// ============================================================================
// File Name: settingspreview.ts
// Purpose: Color calculation math and live preview updating logic for Settings.
// ============================================================================

/**
 * Returns JavaScript string for color math helper functions and live preview updating.
 */
export function getSettingsPreviewScript(): string {
    return `
        function parseHex(hex) {
            let clean = (hex || '').trim().replace(/^#/, '');
            if (clean.length === 3) clean = clean.split('').map(c => c + c).join('');
            if (clean.length !== 6) return { r: 18, g: 16, b: 18 };
            const num = parseInt(clean, 16);
            return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
        }

        function toHex(r, g, b) {
            const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
            return '#' + ((clamp(r) << 16) | (clamp(g) << 8) | clamp(b)).toString(16).padStart(6, '0');
        }

        function mix(hex1, hex2, w) {
            const c1 = parseHex(hex1);
            const c2 = parseHex(hex2);
            return toHex(
                c1.r * (1 - w) + c2.r * w,
                c1.g * (1 - w) + c2.g * w,
                c1.b * (1 - w) + c2.b * w
            );
        }

        function getLum(hex) {
            const { r, g, b } = parseHex(hex);
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }

        function toRgba(hex, alpha) {
            const { r, g, b } = parseHex(hex);
            return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha.toFixed(2) + ')';
        }

        // Live preview and self-theming updater
        function updateThemePreviewAndStyles(themeName, customInput, presetName) {
            const box = document.getElementById('preview-box');
            const pAccent = document.getElementById('preview-accent');
            const pHeader = document.getElementById('preview-header');
            const pBody = document.getElementById('preview-body');
            const pActiveBlock = document.getElementById('preview-active-block');
            const pActiveBar = document.getElementById('preview-active-bar');
            const pCode = document.getElementById('preview-code');
            const pBadge = document.getElementById('preview-badge');
            const customDot = document.getElementById('custom-dot');

            let bg, fg, header, codeBg, border, accent, activeBg, title, badge;

            if (themeName === 'dark') {
                bg = '#121012';
                fg = '#C7BEAF';
                header = '#F6EFE2';
                codeBg = '#181518';
                border = '#282228';
                accent = '#FF2A4D';
                activeBg = 'rgba(255, 42, 77, 0.08)';
                title = 'Dark Theme Preview';
                badge = 'Dark';
                document.body.removeAttribute('style');
                document.body.setAttribute('data-theme', 'dark');
            } else if (themeName === 'light') {
                bg = '#F6EFE2';
                fg = '#2E2A27';
                header = '#121012';
                codeBg = '#EDE5D7';
                border = '#D8CFBF';
                accent = '#A81A32';
                activeBg = 'rgba(168, 26, 50, 0.08)';
                title = 'Light Theme Preview';
                badge = 'Light';
                document.body.removeAttribute('style');
                document.body.setAttribute('data-theme', 'light');
            } else {
                const c = customInput || customColors;
                bg = c.background || '#121012';
                fg = c.foreground || '#C7BEAF';
                accent = c.accent || '#FF2A4D';

                const isDark = getLum(bg) < 128;
                header = isDark ? mix(fg, '#FFFFFF', 0.25) : mix(fg, '#000000', 0.35);
                codeBg = isDark ? mix(bg, fg, 0.08) : mix(bg, fg, 0.07);
                border = isDark ? mix(bg, fg, 0.20) : mix(bg, fg, 0.22);
                activeBg = toRgba(accent, 0.08);

                title = (presetName ? presetName + ' Preset' : 'Custom Theme') + ' Preview';
                badge = presetName || 'Custom';

                document.body.setAttribute('data-theme', 'custom');
                document.body.style.setProperty('--bg-color', bg);
                document.body.style.setProperty('--text-color', fg);
                document.body.style.setProperty('--header-color', header);
                document.body.style.setProperty('--code-bg', codeBg);
                document.body.style.setProperty('--border-color', border);
                document.body.style.setProperty('--theme-red', accent);
            }

            if (customDot) {
                customDot.style.background = customColors.background;
                customDot.style.borderColor = customColors.accent;
            }

            // Update Preview Box UI
            box.style.backgroundColor = bg;
            box.style.borderColor = border;
            pAccent.style.backgroundColor = accent;
            pHeader.style.color = header;
            pHeader.style.borderColor = border;
            pHeader.textContent = title;
            pBody.style.color = fg;
            pActiveBlock.style.backgroundColor = activeBg;
            pActiveBlock.style.color = header;
            pActiveBar.style.backgroundColor = accent;
            pCode.style.backgroundColor = codeBg;
            pCode.style.borderColor = border;
            pCode.style.color = fg;
            pBadge.textContent = badge;
        }
    `;
}
