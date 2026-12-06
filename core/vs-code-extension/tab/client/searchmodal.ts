// ============================================================================
// File Name: searchmodal.ts
// Purpose: In-tab Notion-style documentation search modal dialog client logic.
// ============================================================================

/**
 * Returns JavaScript string for the in-tab search modal, input debouncing, and result selection.
 */
export function getSearchModalScript(): string {
    return `
        // --- SEARCH MODAL STATE ---
        let isSearchOpen = false;
        let searchResults = [];
        let selectedResultIndex = 0;
        let searchDebounceTimer = null;

        function openSearchModal(initialQuery = '') {
            const backdrop = document.getElementById('search-modal-backdrop');
            const input = document.getElementById('search-input');
            if (!backdrop || !input) return;

            backdrop.classList.add('open');
            isSearchOpen = true;
            input.value = initialQuery;
            input.focus();
            if (initialQuery) {
                input.select();
                triggerSearchQuery(initialQuery);
            } else {
                renderSearchResults();
            }
        }

        function closeSearchModal() {
            const backdrop = document.getElementById('search-modal-backdrop');
            if (!backdrop) return;
            backdrop.classList.remove('open');
            isSearchOpen = false;
            document.body.focus();
        }

        function triggerSearchQuery(query) {
            if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
            const clean = query.trim();
            if (!clean) {
                searchResults = [];
                selectedResultIndex = 0;
                renderSearchResults();
                return;
            }
            searchDebounceTimer = setTimeout(() => {
                vscode.postMessage({ command: 'search', query: clean });
            }, 120);
        }

        const searchInput = document.getElementById('search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                triggerSearchQuery(e.target.value);
            });
            searchInput.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.altKey && (e.key === 'u' || e.key === 'U')) {
                    e.preventDefault();
                    e.stopPropagation();
                    vscode.postMessage({ command: 'quit' });
                    return;
                }
                if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    closeSearchModal();
                    return;
                }
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (searchResults.length > 0) {
                        selectedResultIndex = Math.min(searchResults.length - 1, selectedResultIndex + 1);
                        renderSearchResults();
                        scrollSelectedIntoView();
                    }
                    return;
                }
                if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    if (searchResults.length > 0) {
                        selectedResultIndex = Math.max(0, selectedResultIndex - 1);
                        renderSearchResults();
                        scrollSelectedIntoView();
                    }
                    return;
                }
                if (e.key === 'Enter') {
                    e.preventDefault();
                    if (searchResults.length > 0 && searchResults[selectedResultIndex]) {
                        chooseSearchResult(searchResults[selectedResultIndex]);
                    }
                    return;
                }
            });
        }

        function scrollSelectedIntoView() {
            const list = document.getElementById('search-results-list');
            const selected = list ? list.querySelector('.search-result-item.selected') : null;
            if (selected) {
                selected.scrollIntoView({ block: 'nearest' });
            }
        }

        function renderSearchResults() {
            const list = document.getElementById('search-results-list');
            if (!list) return;

            if (searchResults.length === 0) {
                list.innerHTML = '<div class="search-empty">Type keywords above to search documentation & code blocks...</div>';
                return;
            }

            list.innerHTML = searchResults.map((r, idx) => {
                const isSelected = idx === selectedResultIndex;
                const searchType = r.match_source === 'tantivy_fuzzy' ? '(Fuzzy Search)' : '(Index Search)';
                return '<div class="search-result-item ' + (isSelected ? 'selected' : '') + '" data-search-idx="' + idx + '">' +
                    '<div class="search-item-header">' +
                        '<span>' + escapeHtml(r.relative_path) + '</span>' +
                        '<span class="search-badge">' + searchType + '</span>' +
                    '</div>' +
                    '<div class="search-snippet">' + escapeHtml(r.snippet) + '</div>' +
                '</div>';
            }).join('');
        }

        const resultsListEl = document.getElementById('search-results-list');
        if (resultsListEl) {
            resultsListEl.addEventListener('click', (e) => {
                const item = e.target.closest('[data-search-idx]');
                if (item) {
                    const idx = parseInt(item.getAttribute('data-search-idx'), 10);
                    if (searchResults[idx]) {
                        chooseSearchResult(searchResults[idx]);
                    }
                }
            });
        }

        function chooseSearchResult(result) {
            vscode.postMessage({ command: 'selectDocument', result });
        }

        const backdropEl = document.getElementById('search-modal-backdrop');
        if (backdropEl) {
            backdropEl.addEventListener('click', (e) => {
                if (e.target === backdropEl) {
                    closeSearchModal();
                }
            });
        }
    `;
}
