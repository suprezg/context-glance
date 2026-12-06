// ============================================================================
// File Name: tabkeys.ts
// Purpose: Keyboard shortcut router and Vim-style navigation listener.
// ============================================================================

/**
 * Returns JavaScript string for keyboard navigation and command handling.
 */
export function getTabKeysScript(): string {
    return `
        // --- KEYBOARD HANDLING ---
        window.addEventListener('keydown', (e) => {
            if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i'))) {
                return;
            }

            if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
                return;
            }

            // GLOBAL: Ctrl+Alt+U closes tab in ANY state
            const isCloseTab = (e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'u' || e.key === 'U');
            if (isCloseTab) {
                e.preventDefault();
                e.stopPropagation();
                vscode.postMessage({ command: 'quit' });
                return;
            }

            // 1. IF TOO SMALL VIEW: ONLY accept 'q' (or Ctrl+Alt+U) to close tab
            if (isTooSmallView) {
                if (e.key === 'q' || e.key === 'Q') {
                    e.preventDefault();
                    e.stopPropagation();
                    vscode.postMessage({ command: 'quit' });
                } else {
                    e.preventDefault();
                    e.stopPropagation();
                }
                return;
            }

            // 2. IF SEARCH MODAL IS OPEN:
            if (isSearchOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeSearchModal();
                    return;
                }
                return;
            }

            // 3. IF HELP MODAL IS OPEN:
            if (isHelpOpen) {
                if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') {
                    e.preventDefault();
                    closeHelpModal();
                    return;
                }
                return;
            }

            // 4. IF IN-PAGE FIND IS OPEN:
            if (isFindOpen) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeFindWidget();
                    return;
                }
                if (document.activeElement === document.getElementById('find-input')) {
                    return;
                }
            }

            if (e.ctrlKey || e.metaKey || e.altKey) {
                return;
            }

            const isNextBlock = e.key === 'j' || e.key === 'J';
            const isPrevBlock = e.key === 'k' || e.key === 'K';
            const isScrollDown = e.key === 'ArrowDown';
            const isScrollUp = e.key === 'ArrowUp';
            const isTop = e.key === 't' || e.key === 'T';
            const isBottom = e.key === 'b' || e.key === 'B';
            const isNextCodeMath = e.key === 'n' || e.key === 'N';
            const isPrevCodeMath = e.key === 'p' || e.key === 'P';
            const isYank = e.key === 'y' || e.key === 'Y';
            const isFindInPage = e.key === 'f' || e.key === 'F';
            const isSearch = e.key === 's' || e.key === 'S';
            const isPrevDoc = e.key === 'a' || e.key === 'A';
            const isNextDoc = e.key === 'd' || e.key === 'D';
            const isCloseDoc = e.key === 'x' || e.key === 'X';
            const isHelpToggle = e.key === 'h' || e.key === 'H';
            const isToggleDetails = e.key === ' ' || e.code === 'Space';

            const isSupported = isNextBlock || isPrevBlock || isScrollDown || isScrollUp || isTop || isBottom || isNextCodeMath || isPrevCodeMath || isYank || isFindInPage || isSearch || isPrevDoc || isNextDoc || isCloseDoc || isHelpToggle || isToggleDetails;

            if (!isSupported) {
                if (e.key === 'Escape') {
                    showToast("Press Ctrl+Alt+U to close Context Glance");
                    return;
                }
                e.preventDefault();
                e.stopPropagation();
                showToast("Key '" + e.key + "' is not supported (press 'h' for help)");
                return;
            }

            if (openDocs.length === 0 && (isNextBlock || isPrevBlock || isScrollDown || isScrollUp || isTop || isBottom || isNextCodeMath || isPrevCodeMath || isYank || isFindInPage || isCloseDoc || isPrevDoc || isNextDoc || isToggleDetails)) {
                e.preventDefault();
                showToast("Press 's' to search and open documentation");
                return;
            }

            // Scroll View Down: ArrowDown
            if (isScrollDown) {
                e.preventDefault();
                window.scrollBy({ top: 80, behavior: 'smooth' });
                return;
            }

            // Scroll View Up: ArrowUp
            if (isScrollUp) {
                e.preventDefault();
                window.scrollBy({ top: -80, behavior: 'smooth' });
                return;
            }

            // Space: Toggle Details / List Traversal
            if (isToggleDetails) {
                e.preventDefault();
                handleSpaceToggle();
                return;
            }

            // Help Guide: 'h'
            if (isHelpToggle) {
                e.preventDefault();
                openHelpModal();
                return;
            }

            // In-page find: 'f'
            if (isFindInPage) {
                e.preventDefault();
                openFindWidget();
                return;
            }

            // Search: 's'
            if (isSearch) {
                e.preventDefault();
                openSearchModal();
                return;
            }

            // Previous Document Tab: 'a'
            if (isPrevDoc) {
                e.preventDefault();
                if (openDocs.length > 1) {
                    const newIdx = (activeDocIndex - 1 + openDocs.length) % openDocs.length;
                    switchToDoc(newIdx);
                }
                return;
            }

            // Next Document Tab: 'd'
            if (isNextDoc) {
                e.preventDefault();
                if (openDocs.length > 1) {
                    const newIdx = (activeDocIndex + 1) % openDocs.length;
                    switchToDoc(newIdx);
                }
                return;
            }

            // Close Open Document Tab: 'x'
            if (isCloseDoc) {
                e.preventDefault();
                closeDoc(activeDocIndex);
                return;
            }

            // First Content Block: 't'
            if (isTop) {
                e.preventDefault();
                if (blocks.length > 0) {
                    const targetBlock = blocks[0];
                    const containersChanged = closeExitedContainers(targetBlock);
                    if (containersChanged) {
                        blocks = discoverBlocks();
                    }
                    currentBlockIndex = 0;
                    updateActiveBlock();
                }
                return;
            }

            // Last Content Block: 'b'
            if (isBottom) {
                e.preventDefault();
                if (blocks.length > 0) {
                    const targetBlock = blocks[blocks.length - 1];
                    const containersChanged = closeExitedContainers(targetBlock);
                    if (containersChanged) {
                        blocks = discoverBlocks();
                    }
                    currentBlockIndex = blocks.length - 1;
                    updateActiveBlock();
                }
                return;
            }

            // Next Content Block: 'j'
            if (isNextBlock) {
                e.preventDefault();
                if (blocks.length > 0) {
                    if (currentBlockIndex < blocks.length - 1) {
                        const targetBlock = blocks[currentBlockIndex + 1];
                        const containersChanged = closeExitedContainers(targetBlock);
                        if (containersChanged) {
                            blocks = discoverBlocks();
                            const newIdx = blocks.indexOf(targetBlock);
                            currentBlockIndex = (newIdx !== -1) ? newIdx : Math.min(blocks.length - 1, currentBlockIndex + 1);
                        } else {
                            currentBlockIndex++;
                        }
                        updateActiveBlock();
                    }
                }
                return;
            }

            // Previous Content Block: 'k'
            if (isPrevBlock) {
                e.preventDefault();
                if (blocks.length > 0) {
                    if (currentBlockIndex > 0) {
                        const targetBlock = blocks[currentBlockIndex - 1];
                        const containersChanged = closeExitedContainers(targetBlock);
                        if (containersChanged) {
                            blocks = discoverBlocks();
                            const newIdx = blocks.indexOf(targetBlock);
                            currentBlockIndex = (newIdx !== -1) ? newIdx : Math.max(0, currentBlockIndex - 1);
                        } else {
                            currentBlockIndex--;
                        }
                        updateActiveBlock();
                    }
                }
                return;
            }

            // Next Code or Math Block: 'n'
            if (isNextCodeMath) {
                e.preventDefault();
                navigateCodeMathBlock(1);
                return;
            }

            // Previous Code or Math Block: 'p'
            if (isPrevCodeMath) {
                e.preventDefault();
                navigateCodeMathBlock(-1);
                return;
            }

            // Yank: 'y'
            if (isYank) {
                e.preventDefault();
                if (blocks.length === 0) return;

                const block = blocks[currentBlockIndex];
                if (!block) return;
                const type = getBlockType(block);

                if (type === 'code') {
                    let codeText = block.getAttribute('data-raw-code');
                    if (!codeText) {
                        const target = block.querySelector('[data-raw-code]');
                        if (target) codeText = target.getAttribute('data-raw-code');
                    }
                    if (!codeText) {
                        const pre = block.querySelector('pre') || (block.matches('pre') ? block : null);
                        if (pre) codeText = pre.innerText;
                    }
                    if (!codeText) codeText = block.innerText;

                    codeText = codeText.trim();
                    vscode.postMessage({ command: 'yank', text: codeText, blockType: 'code' });
                    showToast('Yanked Code to Clipboard!');
                } else if (type === 'math') {
                    let mathText = block.getAttribute('data-raw-math');
                    if (!mathText) {
                        const target = block.querySelector('[data-raw-math]');
                        if (target) mathText = target.getAttribute('data-raw-math');
                    }
                    if (!mathText) mathText = block.innerText;

                    mathText = mathText.trim();
                    vscode.postMessage({ command: 'yank', text: mathText, blockType: 'math' });
                    showToast('Yanked Math to Clipboard!');
                } else {
                    showToast('Only code and math blocks can be yanked');
                }
                return;
            }
        });
    `;
}
