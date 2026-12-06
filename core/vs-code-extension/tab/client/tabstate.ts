// ============================================================================
// File Name: tabstate.ts
// Purpose: Multi-document state management, tab bar rendering, and doc switching.
// ============================================================================

export interface TabScriptDocOptions {
    theme: string;
    isLightMode: boolean;
    safeTitle: string;
    initialBlockIndex: number;
    hasInitialDoc: boolean;
}

/**
 * Returns JavaScript string for state initialization, document switching, and tab bar.
 */
export function getTabStateScript(options: TabScriptDocOptions): string {
    return `
        window.__isCustomLight = ${options.isLightMode};
        try {
            if (window.mermaid) {
                mermaid.parseError = function(err, hash) {
                    console.warn('[Mermaid parseError hook]', err);
                };
                mermaid.initialize({
                    startOnLoad: false,
                    suppressErrorRendering: true,
                    theme: ${options.isLightMode} ? 'default' : 'dark',
                    securityLevel: 'loose'
                });
            }
        } catch (e) {
            console.warn('Mermaid initialization skipped:', e);
        }

        const vscode = acquireVsCodeApi();

        function escapeHtml(str) {
            if (!str) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        let toastTimer = null;
        function showToast(msg) {
            const toast = document.getElementById('toast');
            if (!toast) return;
            toast.textContent = msg;
            toast.classList.add('show');
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toast.classList.remove('show');
            }, 1900);
        }

        // --- MULTI-DOCUMENT STATE ---
        let openDocs = ${options.hasInitialDoc ? `[
            {
                id: 'initial',
                title: "${options.safeTitle}",
                relativePath: "${options.safeTitle}",
                html: document.getElementById('markdown-container').innerHTML,
                currentBlockIndex: ${options.initialBlockIndex},
                scrollTop: 0
            }
        ]` : `[]`};
        let activeDocIndex = openDocs.length > 0 ? 0 : -1;
        let blocks = [];
        let currentBlockIndex = 0;
        let currentTheme = '${options.theme}';

        // Track scroll position per document so scrolling doesn't leak between docs
        window.addEventListener('scroll', () => {
            if (activeDocIndex >= 0 && openDocs[activeDocIndex]) {
                openDocs[activeDocIndex].scrollTop = window.scrollY;
            }
        }, { passive: true });

        // --- TAB BAR RENDERING & HORIZONTAL SCROLL ---
        function scrollActiveChipIntoView() {
            const tabBar = document.getElementById('top-tab-bar');
            if (!tabBar) return;
            const activeChip = tabBar.querySelector('.tab-chip.active');
            if (!activeChip) return;
            const chipLeft = activeChip.offsetLeft;
            const chipWidth = activeChip.offsetWidth;
            const barWidth = tabBar.clientWidth;
            tabBar.scrollLeft = chipLeft - (barWidth / 2) + (chipWidth / 2);
        }

        function renderTabBar() {
            const tabBar = document.getElementById('top-tab-bar');
            if (!tabBar) return;

            if (openDocs.length === 0) {
                tabBar.style.display = 'none';
                return;
            }

            tabBar.style.display = 'flex';
            tabBar.innerHTML = openDocs.map((doc, idx) => {
                const isActive = idx === activeDocIndex;
                const label = doc.relativePath || doc.title || 'document.md';
                return '<div class="tab-chip ' + (isActive ? 'active' : '') + '" data-index="' + idx + '" title="' + escapeHtml(doc.title || doc.relativePath) + '">' +
                    '<span class="tab-title">' + escapeHtml(label) + '</span>' +
                    '<span class="tab-close" data-close-index="' + idx + '" title="Close document (x)">×</span>' +
                '</div>';
            }).join('');

            requestAnimationFrame(scrollActiveChipIntoView);
        }

        const tabBarEl = document.getElementById('top-tab-bar');
        if (tabBarEl) {
            tabBarEl.addEventListener('click', (e) => {
                const closeBtn = e.target.closest('[data-close-index]');
                if (closeBtn) {
                    e.stopPropagation();
                    const idx = parseInt(closeBtn.getAttribute('data-close-index'), 10);
                    closeDoc(idx);
                    return;
                }
                const chip = e.target.closest('[data-index]');
                if (chip) {
                    const idx = parseInt(chip.getAttribute('data-index'), 10);
                    switchToDoc(idx);
                }
            });
        }

        function switchToDoc(newIdx) {
            if (openDocs.length === 0) return;
            if (newIdx < 0 || newIdx >= openDocs.length) return;

            if (activeDocIndex >= 0 && openDocs[activeDocIndex]) {
                openDocs[activeDocIndex].currentBlockIndex = currentBlockIndex;
                openDocs[activeDocIndex].scrollTop = window.scrollY;
            }

            activeDocIndex = newIdx;
            const doc = openDocs[activeDocIndex];
            const container = document.getElementById('markdown-container');
            container.innerHTML = doc.html;

            blocks = discoverBlocks();
            currentBlockIndex = Math.min(Math.max(0, doc.currentBlockIndex || 0), Math.max(0, blocks.length - 1));

            if (blocks.length > 0 && blocks[currentBlockIndex]) {
                updateActiveBlock(true);
            } else if (typeof doc.scrollTop === 'number') {
                window.scrollTo({ top: doc.scrollTop, behavior: 'auto' });
            } else {
                window.scrollTo({ top: 0, behavior: 'auto' });
            }

            renderTabBar();

            renderMermaid().then(() => {
                if (blocks.length > 0 && blocks[currentBlockIndex]) {
                    updateActiveBlock(true);
                }
            });

            document.body.focus();

            if (typeof isFindOpen !== 'undefined' && isFindOpen) {
                clearInPageFind();
                const findInput = document.getElementById('find-input');
                if (findInput && findInput.value.trim().length > 0) {
                    performInPageFind(findInput.value);
                }
            }
        }

        function closeDoc(idx) {
            if (idx < 0 || idx >= openDocs.length) return;
            const closedTitle = openDocs[idx].relativePath || openDocs[idx].title;
            openDocs.splice(idx, 1);

            if (openDocs.length === 0) {
                if (typeof isFindOpen !== 'undefined' && isFindOpen) {
                    closeFindWidget();
                }
                activeDocIndex = -1;
                blocks = [];
                const container = document.getElementById('markdown-container');
                container.innerHTML = '<div class="empty-state">' +
                    '<h3>No Open Documents</h3>' +
                    '<p>Press <kbd>s</kbd> to search and reference documents.</p>' +
                '</div>';
                document.getElementById('glance-block-badge').textContent = 'No Document';
                renderTabBar();
                showToast('Closed ' + closedTitle);
                return;
            }

            const nextIdx = Math.min(idx, openDocs.length - 1);
            activeDocIndex = -1;
            switchToDoc(nextIdx);
            showToast('Closed ' + closedTitle);
        }
    `;
}
