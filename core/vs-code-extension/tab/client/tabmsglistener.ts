// ============================================================================
// File Name: tabmsglistener.ts
// Purpose: Extension IPC message listener and viewport resize guard logic.
// ============================================================================

/**
 * Returns JavaScript string for responsive resize monitoring and extension IPC messages.
 */
export function getTabMsgListenerScript(): string {
    return `
        // --- RESPONSIVE VIEWPORT HANDLING ---
        let isTooSmallView = false;
        function handleResize() {
            const width = window.innerWidth;
            const height = window.innerHeight;

            const tooSmallOverlay = document.getElementById('too-small-overlay');
            const mainContainer = document.getElementById('markdown-container');
            const topBar = document.getElementById('top-tab-bar');
            const statusBar = document.querySelector('.vim-status-bar');

            if (width < 640 || height < 180) {
                isTooSmallView = true;
                if (tooSmallOverlay) tooSmallOverlay.style.display = 'flex';
                if (mainContainer) mainContainer.style.display = 'none';
                if (topBar) topBar.style.display = 'none';
                if (statusBar) statusBar.style.display = 'none';
            } else {
                isTooSmallView = false;
                if (tooSmallOverlay) tooSmallOverlay.style.display = 'none';
                if (mainContainer) mainContainer.style.display = 'block';
                if (statusBar) statusBar.style.display = 'flex';
                if (openDocs.length > 0 && topBar) {
                    topBar.style.display = 'flex';
                    requestAnimationFrame(scrollActiveChipIntoView);
                }
            }
        }
        window.addEventListener('resize', handleResize);
        setTimeout(handleResize, 50);

        // --- EXTENSION IPC LISTENER ---
        window.addEventListener('message', (event) => {
            const message = event.data;
            if (!message || !message.command) return;

            switch (message.command) {
                case 'searchResults': {
                    searchResults = message.results || [];
                    selectedResultIndex = 0;
                    renderSearchResults();
                    break;
                }

                case 'openDocument': {
                    if (activeDocIndex >= 0 && openDocs[activeDocIndex]) {
                        openDocs[activeDocIndex].currentBlockIndex = currentBlockIndex;
                        openDocs[activeDocIndex].scrollTop = window.scrollY;
                    }

                    const existingIdx = openDocs.findIndex(d => 
                        (message.documentId && d.id === message.documentId) || 
                        (message.relativePath && d.relativePath === message.relativePath)
                    );

                    if (existingIdx !== -1) {
                        openDocs[existingIdx].html = message.renderedHtml;
                        openDocs[existingIdx].currentBlockIndex = message.targetBlockIdx || 0;
                        openDocs[existingIdx].scrollTop = 0;
                        switchToDoc(existingIdx);
                    } else {
                        const newDoc = {
                            id: message.documentId || ('doc_' + Date.now()),
                            title: message.title,
                            relativePath: message.relativePath,
                            html: message.renderedHtml,
                            currentBlockIndex: message.targetBlockIdx || 0,
                            scrollTop: 0
                        };
                        openDocs.push(newDoc);
                        switchToDoc(openDocs.length - 1);
                    }

                    closeSearchModal();
                    break;
                }

                case 'triggerSearch': {
                    openSearchModal(message.query || '');
                    break;
                }

                case 'setTheme': {
                    if (message.theme) {
                        currentTheme = message.theme;
                        document.body.setAttribute('data-theme', message.theme);
                        if (message.theme === 'custom' && message.customTheme) {
                            applyCustomPalette(message.customTheme);
                            window.__isCustomLight = !message.customTheme.isDark;
                            document.body.setAttribute('data-theme-mode', message.customTheme.isDark ? 'dark' : 'light');
                        } else {
                            clearCustomPalette();
                            const isLight = (message.theme === 'light');
                            window.__isCustomLight = isLight;
                            document.body.setAttribute('data-theme-mode', isLight ? 'light' : 'dark');
                        }
                        renderMermaid();
                        updateActiveBlock(true);
                    }
                    break;
                }
            }
        });
    `;
}
