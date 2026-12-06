// ============================================================================
// File Name: findwidget.ts
// Purpose: In-page text search widget, DOM text node walker, and match cycling.
// ============================================================================

/**
 * Returns JavaScript string for in-page find bar, DOM highlight generation, and navigation.
 */
export function getFindWidgetScript(): string {
    return `
        // --- IN-PAGE FIND (f) ---
        let isFindOpen = false;
        let findMatches = [];
        let currentFindIndex = -1;

        function openFindWidget() {
            if (openDocs.length === 0) {
                showToast("Open a document first to search inside it");
                return;
            }
            if (isSearchOpen) closeSearchModal();
            if (isHelpOpen) closeHelpModal();

            const widget = document.getElementById('find-widget');
            const input = document.getElementById('find-input');
            if (!widget || !input) return;

            widget.style.display = 'flex';
            isFindOpen = true;
            input.focus();
            input.select();

            if (input.value && input.value.trim().length > 0) {
                performInPageFind(input.value);
            }
        }

        function closeFindWidget() {
            const widget = document.getElementById('find-widget');
            if (widget) {
                widget.style.display = 'none';
            }
            isFindOpen = false;
            clearInPageFind();
            document.body.focus();
            blocks = discoverBlocks();
            updateActiveBlock(true);
        }

        function clearInPageFind() {
            const container = document.getElementById('markdown-container');
            if (container) {
                const marks = container.querySelectorAll('.glance-find-match');
                marks.forEach(mark => {
                    const parent = mark.parentNode;
                    if (parent) {
                        parent.replaceChild(document.createTextNode(mark.textContent || ''), mark);
                        parent.normalize();
                    }
                });
            }
            findMatches = [];
            currentFindIndex = -1;
            const counter = document.getElementById('find-counter');
            if (counter) counter.textContent = '0/0';
        }

        function revealElementInDetails(el) {
            const container = document.getElementById('markdown-container');
            let curr = el.parentElement;
            while (curr && curr !== container) {
                if (curr.tagName === 'DETAILS' && !curr.open) {
                    curr.open = true;
                }
                if ((curr.tagName === 'UL' || curr.tagName === 'OL') && !curr.classList.contains('glance-list-expanded')) {
                    curr.classList.add('glance-list-expanded');
                }
                curr = curr.parentElement;
            }
        }

        function performInPageFind(query) {
            clearInPageFind();

            const counter = document.getElementById('find-counter');
            if (!query || query.trim().length === 0) {
                if (counter) counter.textContent = '0/0';
                return;
            }

            const container = document.getElementById('markdown-container');
            if (!container) return;

            const walker = document.createTreeWalker(
                container,
                NodeFilter.SHOW_TEXT,
                {
                    acceptNode: function(node) {
                        const parent = node.parentElement;
                        if (!parent) return NodeFilter.FILTER_REJECT;
                        const tagName = parent.tagName;
                        if (tagName === 'SCRIPT' || tagName === 'STYLE') {
                            return NodeFilter.FILTER_REJECT;
                        }
                        if (parent.closest('#find-widget, #search-modal-backdrop, #help-modal-backdrop, .top-tab-bar, .vim-status-bar')) {
                            return NodeFilter.FILTER_REJECT;
                        }
                        return node.nodeValue && node.nodeValue.length > 0
                            ? NodeFilter.FILTER_ACCEPT
                            : NodeFilter.FILTER_SKIP;
                    }
                }
            );

            const textNodes = [];
            let node;
            while ((node = walker.nextNode())) {
                textNodes.push(node);
            }

            const queryLower = query.toLowerCase();
            const queryLen = query.length;
            const createdMarks = [];

            for (let t = 0; t < textNodes.length; t++) {
                const textNode = textNodes[t];
                const text = textNode.nodeValue || '';
                const textLower = text.toLowerCase();
                let matchIdx = textLower.indexOf(queryLower);

                if (matchIdx === -1) continue;

                const parent = textNode.parentNode;
                if (!parent) continue;

                const fragment = document.createDocumentFragment();
                let lastIdx = 0;

                while (matchIdx !== -1) {
                    if (matchIdx > lastIdx) {
                        fragment.appendChild(document.createTextNode(text.substring(lastIdx, matchIdx)));
                    }
                    const mark = document.createElement('mark');
                    mark.className = 'glance-find-match';
                    mark.textContent = text.substring(matchIdx, matchIdx + queryLen);
                    fragment.appendChild(mark);
                    createdMarks.push(mark);

                    lastIdx = matchIdx + queryLen;
                    matchIdx = textLower.indexOf(queryLower, lastIdx);
                }

                if (lastIdx < text.length) {
                    fragment.appendChild(document.createTextNode(text.substring(lastIdx)));
                }

                parent.replaceChild(fragment, textNode);
            }

            findMatches = createdMarks;
            if (findMatches.length > 0) {
                currentFindIndex = 0;
                const activeMatch = findMatches[0];
                activeMatch.classList.add('glance-find-active');
                revealElementInDetails(activeMatch);
                activeMatch.scrollIntoView({ behavior: 'auto', block: 'center' });
                if (counter) counter.textContent = '1/' + findMatches.length;
            } else {
                currentFindIndex = -1;
                if (counter) counter.textContent = '0/0';
            }
        }

        function findNext() {
            if (findMatches.length === 0) return;
            findMatches[currentFindIndex].classList.remove('glance-find-active');
            currentFindIndex = (currentFindIndex + 1) % findMatches.length;
            const activeMatch = findMatches[currentFindIndex];
            activeMatch.classList.add('glance-find-active');
            revealElementInDetails(activeMatch);
            activeMatch.scrollIntoView({ behavior: 'auto', block: 'center' });
            const counter = document.getElementById('find-counter');
            if (counter) counter.textContent = (currentFindIndex + 1) + '/' + findMatches.length;
        }

        function findPrev() {
            if (findMatches.length === 0) return;
            findMatches[currentFindIndex].classList.remove('glance-find-active');
            currentFindIndex = (currentFindIndex - 1 + findMatches.length) % findMatches.length;
            const activeMatch = findMatches[currentFindIndex];
            activeMatch.classList.add('glance-find-active');
            revealElementInDetails(activeMatch);
            activeMatch.scrollIntoView({ behavior: 'auto', block: 'center' });
            const counter = document.getElementById('find-counter');
            if (counter) counter.textContent = (currentFindIndex + 1) + '/' + findMatches.length;
        }

        const findInputEl = document.getElementById('find-input');
        if (findInputEl) {
            findInputEl.addEventListener('input', (e) => {
                performInPageFind(e.target.value);
            });
            findInputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    if (e.shiftKey) {
                        findPrev();
                    } else {
                        findNext();
                    }
                    return;
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    closeFindWidget();
                    return;
                }
            });
        }

        const findPrevBtnEl = document.getElementById('find-prev-btn');
        if (findPrevBtnEl) {
            findPrevBtnEl.addEventListener('click', () => {
                findPrev();
                findInputEl?.focus();
            });
        }

        const findNextBtnEl = document.getElementById('find-next-btn');
        if (findNextBtnEl) {
            findNextBtnEl.addEventListener('click', () => {
                findNext();
                findInputEl?.focus();
            });
        }

        const findCloseBtnEl = document.getElementById('find-close-btn');
        if (findCloseBtnEl) {
            findCloseBtnEl.addEventListener('click', () => {
                closeFindWidget();
            });
        }
    `;
}
