// ============================================================================
// File Name: listtraversal.ts
// Purpose: Interactive list item expansion, Space toggling, and details unfolding.
// ============================================================================

/**
 * Returns JavaScript string for list item traversal, Space key actions, and details expanding.
 */
export function getListTraversalScript(): string {
    return `
        function collapseListBlock(listEl) {
            if (!listEl) return;
            const nestedExpanded = listEl.querySelectorAll('.glance-list-expanded');
            nestedExpanded.forEach(l => {
                l.classList.remove('glance-list-expanded');
                delete l.dataset.autoExpanded;
                l.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));
            });
            listEl.classList.remove('glance-list-expanded');
            delete listEl.dataset.autoExpanded;
            listEl.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));

            blocks = discoverBlocks();
            const newIdx = blocks.indexOf(listEl);
            if (newIdx !== -1) {
                currentBlockIndex = newIdx;
            } else {
                currentBlockIndex = Math.min(blocks.length - 1, Math.max(0, currentBlockIndex));
            }
            updateActiveBlock(true);
            showToast('Exited List');
        }

        function toggleDetailsBlock() {
            if (blocks.length === 0) return;
            const activeBlock = blocks[currentBlockIndex];
            if (!activeBlock) return;

            const details = activeBlock.closest('details');
            if (!details) {
                return;
            }

            delete details.dataset.autoOpened;

            if (details.open) {
                const innerDetails = details.querySelectorAll('details');
                innerDetails.forEach(d => {
                    d.open = false;
                    delete d.dataset.autoOpened;
                    d.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));
                });
                const innerLists = details.querySelectorAll('.glance-list-expanded');
                innerLists.forEach(l => {
                    l.classList.remove('glance-list-expanded');
                    delete l.dataset.autoExpanded;
                    l.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));
                });
                details.querySelectorAll('.glance-active-block').forEach(el => el.classList.remove('glance-active-block'));

                details.open = false;
                blocks = discoverBlocks();
                const summary = details.querySelector(':scope > summary') || details;
                const newIdx = blocks.indexOf(summary);
                if (newIdx !== -1) {
                    currentBlockIndex = newIdx;
                } else {
                    currentBlockIndex = Math.min(currentBlockIndex, Math.max(0, blocks.length - 1));
                }
                updateActiveBlock(true);
                showToast('Closed Details');
            } else {
                details.open = true;
                blocks = discoverBlocks();
                const summary = details.querySelector(':scope > summary') || details;
                const newIdx = blocks.indexOf(summary);
                if (newIdx !== -1) {
                    currentBlockIndex = newIdx;
                }
                updateActiveBlock(true);
                renderMermaid();
                showToast('Opened Details');
            }
        }

        function handleSpaceToggle() {
            if (blocks.length === 0) return;
            const activeBlock = blocks[currentBlockIndex];
            if (!activeBlock) return;

            // 1. If activeBlock is an unexpanded list -> expand it
            if ((activeBlock.tagName === 'UL' || activeBlock.tagName === 'OL') && !activeBlock.classList.contains('glance-list-expanded')) {
                activeBlock.classList.add('glance-list-expanded');
                blocks = discoverBlocks();
                const firstChildBlock = blocks.find(b => activeBlock.contains(b));
                if (firstChildBlock) {
                    currentBlockIndex = blocks.indexOf(firstChildBlock);
                }
                updateActiveBlock(true);
                showToast('Traversing List');
                return;
            }

            // 2. If activeBlock is summary or details -> toggle details
            if (activeBlock.tagName === 'SUMMARY' || activeBlock.tagName === 'DETAILS') {
                toggleDetailsBlock();
                return;
            }

            // 3. If activeBlock is inside an expanded list or inside details, find innermost container
            const enclosingList = activeBlock.closest('ul.glance-list-expanded, ol.glance-list-expanded');
            const enclosingDetails = activeBlock.closest('details');

            if (enclosingList && enclosingDetails) {
                if (enclosingDetails.contains(enclosingList)) {
                    collapseListBlock(enclosingList);
                } else {
                    toggleDetailsBlock();
                }
                return;
            }

            if (enclosingList) {
                collapseListBlock(enclosingList);
                return;
            }

            if (enclosingDetails) {
                toggleDetailsBlock();
                return;
            }

            showToast('Space toggles Details or List blocks');
        }

        document.addEventListener('toggle', (e) => {
            if (e.target && e.target.tagName === 'DETAILS') {
                delete e.target.dataset.autoOpened;
                const prevActive = blocks[currentBlockIndex];
                blocks = discoverBlocks();
                if (prevActive && blocks.includes(prevActive)) {
                    currentBlockIndex = blocks.indexOf(prevActive);
                } else {
                    const sum = e.target.querySelector(':scope > summary') || e.target;
                    const idx = blocks.indexOf(sum);
                    if (idx !== -1) currentBlockIndex = idx;
                }
                updateActiveBlock(true);
            }
        }, true);
    `;
}
