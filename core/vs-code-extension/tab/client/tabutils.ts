// ============================================================================
// File Name: tabutils.ts
// Purpose: Custom theme palette applicators, offline Mermaid engine, and Help modal.
// ============================================================================

/**
 * Returns JavaScript string for theme palette switching, offline Mermaid rendering, and Help dialog.
 */
export function getTabUtilsScript(): string {
    return `
        function ensureFocus() {
            try {
                window.focus();
                if (!isSearchOpen) {
                    document.body.focus();
                } else {
                    const inp = document.getElementById('search-input');
                    if (inp) inp.focus();
                }
            } catch (err) {}
        }
        window.addEventListener('load', ensureFocus);
        window.addEventListener('click', () => {
            if (!isSearchOpen) {
                document.body.focus();
            }
        });
        setTimeout(ensureFocus, 50);
        setTimeout(ensureFocus, 150);

        // --- CUSTOM THEME APPLICATION ---
        function applyCustomPalette(p) {
            if (!p) return;
            const r = document.body.style;
            r.setProperty('--bg-color', p.bgColor);
            r.setProperty('--text-color', p.textColor);
            r.setProperty('--header-color', p.headerColor);
            r.setProperty('--code-bg', p.codeBg);
            r.setProperty('--border-color', p.borderColor);
            r.setProperty('--toast-bg', p.toastBg);
            r.setProperty('--toast-text', p.toastText);
            r.setProperty('--status-bg', p.statusBg);
            r.setProperty('--hints-color', p.hintsColor);
            r.setProperty('--hints-key', p.hintsKey);
            r.setProperty('--inline-code-color', p.inlineCodeColor);
            r.setProperty('--active-block-bg', p.activeBlockBg);
            r.setProperty('--link-color', p.linkColor);
            r.setProperty('--modal-bg', p.modalBg);
            r.setProperty('--modal-input-bg', p.modalInputBg);
            r.setProperty('--search-item-hover', p.searchItemHover);
            r.setProperty('--search-badge-bg', p.searchBadgeBg);
            r.setProperty('--search-badge-text', p.searchBadgeText);
            r.setProperty('--theme-red', p.themeRed);
        }

        function clearCustomPalette() {
            const vars = [
                '--bg-color', '--text-color', '--header-color', '--code-bg',
                '--border-color', '--toast-bg', '--toast-text', '--status-bg',
                '--hints-color', '--hints-key', '--inline-code-color', '--active-block-bg',
                '--link-color', '--modal-bg', '--modal-input-bg', '--search-item-hover',
                '--search-badge-bg', '--search-badge-text', '--theme-red'
            ];
            for (let i = 0; i < vars.length; i++) {
                document.body.style.removeProperty(vars[i]);
            }
        }

        // --- MERMAID OFFLINE RENDERING ---
        async function renderMermaid() {
            if (!window.mermaid) return;
            try {
                mermaid.parseError = function(err, hash) {
                    console.warn('[Mermaid parseError hook]', err);
                };
                const isLight = currentTheme === 'light' || (currentTheme === 'custom' && window.__isCustomLight);
                mermaid.initialize({
                    startOnLoad: false,
                    suppressErrorRendering: true,
                    theme: isLight ? 'default' : 'dark',
                    securityLevel: 'loose'
                });
                const divs = document.querySelectorAll('.mermaid');
                for (let i = 0; i < divs.length; i++) {
                    const el = divs[i];
                    const status = el.getAttribute('data-mermaid-status');
                    const renderedTheme = el.getAttribute('data-mermaid-theme');

                    if (status === 'error') {
                        continue;
                    }
                    if (status === 'rendered' && renderedTheme === currentTheme) {
                        continue;
                    }

                    const raw = el.getAttribute('data-raw-code') || el.textContent;
                    if (!raw || !raw.trim()) continue;

                    const id = 'cg-mermaid-' + Date.now() + '-' + i;
                    try {
                        const res = await mermaid.render(id, raw.trim());
                        if (res && res.svg) {
                            el.innerHTML = res.svg;
                            el.setAttribute('data-mermaid-status', 'rendered');
                            el.setAttribute('data-mermaid-theme', currentTheme);
                        }
                    } catch (blockErr) {
                        console.warn('[Mermaid] block render failed:', blockErr);
                        el.setAttribute('data-mermaid-status', 'error');

                        const strayIds = ['d' + id, id, 'd' + id + '-svg'];
                        for (const sId of strayIds) {
                            const stray = document.getElementById(sId);
                            if (stray && stray.parentNode) {
                                stray.parentNode.removeChild(stray);
                            }
                        }
                        const strayNodes = document.body.querySelectorAll('[id*="' + id + '"]');
                        strayNodes.forEach(node => {
                            if (node && node.parentNode && node !== el && !el.contains(node)) {
                                node.parentNode.removeChild(node);
                            }
                        });

                        const errMsg = (blockErr && (blockErr.message || blockErr.str)) ? String(blockErr.message || blockErr.str) : 'Syntax error in Mermaid diagram';
                        el.innerHTML = '<div class="mermaid-error-box">' +
                            '<div class="mermaid-error-header">' +
                                '<span class="mermaid-error-title">Mermaid Diagram Error</span>' +
                            '</div>' +
                            '<div class="mermaid-error-msg">' + escapeHtml(errMsg) + '</div>' +
                            '<pre class="mermaid-error-raw"><code>' + escapeHtml(raw.trim()) + '</code></pre>' +
                        '</div>';
                    }
                }
            } catch (err) {
                console.warn('[Mermaid] initialization error:', err);
            }
        }

        // --- HELP MODAL LOGIC ---
        let isHelpOpen = false;
        function openHelpModal() {
            const backdrop = document.getElementById('help-modal-backdrop');
            if (!backdrop) return;
            backdrop.classList.add('open');
            isHelpOpen = true;
        }

        function closeHelpModal() {
            const backdrop = document.getElementById('help-modal-backdrop');
            if (!backdrop) return;
            backdrop.classList.remove('open');
            isHelpOpen = false;
            document.body.focus();
        }

        const helpBtnEl = document.getElementById('help-pill-btn');
        if (helpBtnEl) {
            helpBtnEl.addEventListener('click', openHelpModal);
        }
        const helpBackdropEl = document.getElementById('help-modal-backdrop');
        if (helpBackdropEl) {
            helpBackdropEl.addEventListener('click', (e) => {
                if (e.target === helpBackdropEl) {
                    closeHelpModal();
                }
            });
        }
        const helpCloseTagEl = document.getElementById('help-close-tag');
        if (helpCloseTagEl) {
            helpCloseTagEl.addEventListener('click', closeHelpModal);
        }
    `;
}
