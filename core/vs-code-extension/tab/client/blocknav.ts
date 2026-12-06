// ============================================================================
// File Name: blocknav.ts
// Purpose: Block discovery, active block indicator, and code/math navigation.
// ============================================================================

export interface BlockNavOptions {
    autoSearch: boolean;
    escapedQuery: string;
    initialBlockIndex: number;
}

/**
 * Returns JavaScript string for block discovery, active indicator, and block navigation.
 */
export function getBlockNavScript(options: BlockNavOptions): string {
    return `
        function isElementVisibleInDetails(el, container) {
            let curr = el.parentElement;
            while (curr && curr !== container) {
                if (curr.tagName === 'DETAILS') {
                    if (el.tagName === 'SUMMARY' && el.parentElement === curr) {
                        let higher = curr.parentElement;
                        while (higher && higher !== container) {
                            if (higher.tagName === 'DETAILS' && !higher.open) {
                                return false;
                            }
                            higher = higher.parentElement;
                        }
                        return true;
                    }
                    if (!curr.open) {
                        return false;
                    }
                }
                curr = curr.parentElement;
            }
            return true;
        }

        function isElementVisibleInLists(el, container) {
            let curr = el.parentElement;
            while (curr && curr !== container) {
                if (curr.tagName === 'UL' || curr.tagName === 'OL') {
                    if (!curr.classList.contains('glance-list-expanded')) {
                        return false;
                    }
                }
                curr = curr.parentElement;
            }
            return true;
        }

        function discoverBlocks() {
            const container = document.querySelector('.markdown-container');
            if (!container) return [];

            const candidates = container.querySelectorAll(
                'h1, h2, h3, h4, h5, h6, p, .code-block-target, .math-block-target, summary, details, table, blockquote, ul, ol, li'
            );

            return Array.from(candidates).filter(el => {
                if (el.tagName === 'DETAILS' && el.querySelector(':scope > summary')) {
                    return false;
                }

                if ((el.tagName === 'UL' || el.tagName === 'OL') && el.classList.contains('glance-list-expanded')) {
                    return false;
                }

                if (!isElementVisibleInDetails(el, container)) {
                    return false;
                }

                if (!isElementVisibleInLists(el, container)) {
                    return false;
                }

                if (el.tagName === 'P' && el.parentElement && el.parentElement.tagName === 'LI') {
                    return false;
                }

                let parent = el.parentElement;
                while (parent && parent !== container) {
                    const isExpandedList = (parent.tagName === 'UL' || parent.tagName === 'OL') && parent.classList.contains('glance-list-expanded');
                    if (parent.tagName !== 'DETAILS' && !isExpandedList && parent.tagName !== 'LI') {
                        if (parent.matches('h1, h2, h3, h4, h5, h6, p, .code-block-target, .math-block-target, summary, table, blockquote, ul, ol')) {
                            return false;
                        }
                    }
                    parent = parent.parentElement;
                }
                return true;
            });
        }

        function getBlockType(block) {
            if (block.classList.contains('code-block-target') || 
                block.classList.contains('code-block-wrapper') || 
                block.classList.contains('mermaid') || 
                block.matches('pre.shiki')) {
                return 'code';
            }
            if (block.classList.contains('math-block-target') || 
                block.classList.contains('katex-display')) {
                return 'math';
            }
            if (block.matches('h1, h2, h3, h4, h5, h6')) return 'heading';
            if (block.matches('details, summary')) return 'details';
            if (block.matches('table')) return 'table';
            if (block.matches('ul, ol')) return 'list';
            if (block.matches('li')) return 'point';
            if (block.matches('blockquote')) return 'quote';
            return 'paragraph';
        }

        function isYankable(type) {
            return type === 'code' || type === 'math';
        }

        function updateActiveBlock(instant = false) {
            const container = document.querySelector('.markdown-container') || document.body;
            if (container) {
                container.querySelectorAll('.glance-active-block').forEach(b => b.classList.remove('glance-active-block'));
            }

            if (blocks.length === 0) return;

            const block = blocks[currentBlockIndex];
            if (!block) return;
            block.classList.add('glance-active-block');
            block.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));

            const isLastBlock = (currentBlockIndex === blocks.length - 1);

            if (currentBlockIndex === 0 && !isLastBlock) {
                window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' });
            } else {
                const rect = block.getBoundingClientRect();
                const currentScroll = window.scrollY || document.documentElement.scrollTop;
                const blockDocTop = rect.top + currentScroll;
                const topBar = document.getElementById('top-tab-bar');
                const topBarHeight = (topBar && topBar.style.display !== 'none' && openDocs.length > 0) ? topBar.offsetHeight : 0;
                
                let targetScrollTop;
                if (isLastBlock) {
                    targetScrollTop = Math.max(0, blockDocTop - (window.innerHeight / 2));
                } else {
                    targetScrollTop = Math.max(0, blockDocTop - (topBarHeight + 50));
                }

                window.scrollTo({ top: targetScrollTop, behavior: instant ? 'auto' : 'smooth' });
            }

            const type = getBlockType(block);
            const badge = document.getElementById('glance-block-badge');
            let readableType = type.charAt(0).toUpperCase() + type.slice(1);
            if (type === 'details') {
                const d = block.closest('details');
                if (d) {
                    readableType = d.open ? 'Details (Open)' : 'Details (Closed)';
                }
            } else if (type === 'point') {
                readableType = 'Point';
            } else if (type === 'list') {
                readableType = 'List';
            }
            badge.textContent = readableType + ' [' + (currentBlockIndex + 1) + '/' + blocks.length + ']';
        }

        function closeExitedContainers(nextBlock) {
            const container = document.querySelector('.markdown-container');
            if (!container) return false;

            let changed = false;

            const autoOpenedDetails = container.querySelectorAll('details[data-auto-opened="true"]');
            autoOpenedDetails.forEach(details => {
                if (!nextBlock || !details.contains(nextBlock)) {
                    details.open = false;
                    delete details.dataset.autoOpened;
                    details.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));
                    changed = true;
                }
            });

            const autoExpandedLists = container.querySelectorAll('[data-auto-expanded="true"]');
            autoExpandedLists.forEach(list => {
                if (!nextBlock || !list.contains(nextBlock)) {
                    list.classList.remove('glance-list-expanded');
                    delete list.dataset.autoExpanded;
                    list.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));
                    changed = true;
                }
            });

            return changed;
        }

        function navigateCodeMathBlock(direction) {
            const container = document.querySelector('.markdown-container');
            if (!container) return;

            const allCodeMath = Array.from(container.querySelectorAll('.code-block-target, .math-block-target'));
            if (allCodeMath.length === 0) {
                showToast('No Code or Math blocks in document');
                return;
            }

            const currentBlock = blocks[currentBlockIndex];
            let targetEl = null;

            if (direction > 0) {
                if (currentBlock) {
                    for (const el of allCodeMath) {
                        if (el === currentBlock) continue;
                        const pos = currentBlock.compareDocumentPosition(el);
                        if (pos & Node.DOCUMENT_POSITION_FOLLOWING) {
                            targetEl = el;
                            break;
                        }
                    }
                } else {
                    targetEl = allCodeMath[0];
                }

                if (!targetEl) {
                    showToast('No more Code or Math blocks below');
                    return;
                }
            } else {
                if (currentBlock) {
                    for (let i = allCodeMath.length - 1; i >= 0; i--) {
                        const el = allCodeMath[i];
                        if (el === currentBlock) continue;
                        const pos = currentBlock.compareDocumentPosition(el);
                        if (pos & Node.DOCUMENT_POSITION_PRECEDING) {
                            targetEl = el;
                            break;
                        }
                    }
                } else {
                    targetEl = allCodeMath[allCodeMath.length - 1];
                }

                if (!targetEl) {
                    showToast('No more Code or Math blocks above');
                    return;
                }
            }

            closeExitedContainers(targetEl);

            let curr = targetEl.parentElement;
            while (curr && curr !== container) {
                if (curr.tagName === 'DETAILS' && !curr.open) {
                    curr.open = true;
                    curr.dataset.autoOpened = 'true';
                }
                if ((curr.tagName === 'UL' || curr.tagName === 'OL') && !curr.classList.contains('glance-list-expanded')) {
                    curr.classList.add('glance-list-expanded');
                    curr.dataset.autoExpanded = 'true';
                }
                curr = curr.parentElement;
            }

            blocks = discoverBlocks();
            const targetIdx = blocks.indexOf(targetEl);
            if (targetIdx !== -1) {
                currentBlockIndex = targetIdx;
                updateActiveBlock();
                renderMermaid();
            }
        }

        function initBlocks() {
            renderTabBar();
            if (openDocs.length === 0) {
                document.getElementById('glance-block-badge').textContent = 'No Document';
                if (${options.autoSearch}) {
                    openSearchModal("${options.escapedQuery}");
                }
                return;
            }
            blocks = discoverBlocks();
            if (blocks.length > 0) {
                currentBlockIndex = Math.min(blocks.length - 1, ${options.initialBlockIndex});
                updateActiveBlock(true);
                renderMermaid().then(() => {
                    if (blocks.length > 0 && blocks[currentBlockIndex]) {
                        updateActiveBlock(true);
                    }
                });
            }
            if (${options.autoSearch}) {
                openSearchModal("${options.escapedQuery}");
            }
        }

        setTimeout(initBlocks, 100);
    `;
}
