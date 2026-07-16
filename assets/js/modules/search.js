const SEARCH_MIN_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 220;

let searchState = {
    query: '',
    results: [],
    selectedIndex: -1,
    timer: null,
    controller: null,
};

function ensureSearchDom() {
    const sidebar = document.querySelector('.nav-sidebar');
    if (!sidebar) return null;

    let wrapper = sidebar.querySelector('.sidebar-search');
    if (!wrapper) {
        wrapper = document.createElement('div');
        wrapper.className = 'sidebar-search';
        wrapper.setAttribute('role', 'search');

        const label = document.createElement('label');
        label.className = 'sr-only';
        label.setAttribute('for', 'doc-search');
        label.textContent = '搜索笔记';

        const input = document.createElement('input');
        input.id = 'doc-search';
        input.className = 'search-input';
        input.type = 'search';
        input.autocomplete = 'off';
        input.placeholder = '搜索笔记';

        const results = document.createElement('div');
        results.id = 'search-results';
        results.className = 'search-results';
        results.setAttribute('role', 'listbox');
        results.setAttribute('aria-label', '搜索结果');

        wrapper.appendChild(label);
        wrapper.appendChild(input);
        wrapper.appendChild(results);

        const logo = sidebar.querySelector('.logo');
        logo?.insertAdjacentElement('afterend', wrapper);
    }

    return {
        input: wrapper.querySelector('#doc-search'),
        results: wrapper.querySelector('#search-results'),
    };
}

function escapeHtml(value) {
    return value
        .toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function setMessage(resultsEl, message) {
    resultsEl.classList.toggle('is-open', Boolean(message));
    resultsEl.innerHTML = message ? `<div class="search-message">${escapeHtml(message)}</div>` : '';
}

function updateSelection(input, resultsEl) {
    const items = Array.from(resultsEl.querySelectorAll('.search-result'));
    items.forEach((item, index) => {
        const selected = index === searchState.selectedIndex;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-selected', String(selected));
        if (selected) {
            input.setAttribute('aria-activedescendant', item.id);
            item.scrollIntoView({ block: 'nearest' });
        }
    });

    if (searchState.selectedIndex < 0) {
        input.removeAttribute('aria-activedescendant');
    }
}

function renderResults(input, resultsEl) {
    const { query, results } = searchState;
    if (query.trim().length < SEARCH_MIN_LENGTH) {
        setMessage(resultsEl, '');
        return;
    }

    if (!results.length) {
        setMessage(resultsEl, '没有匹配的笔记');
        return;
    }

    resultsEl.classList.add('is-open');
    resultsEl.innerHTML = results.map((result, index) => `
        <a id="search-result-${index}" class="search-result" role="option" aria-selected="false" href="${escapeHtml(result.url)}">
            <span class="search-result-title">${escapeHtml(result.title || result.url)}</span>
            <span class="search-result-preview">${escapeHtml(result.preview || '')}</span>
        </a>
    `).join('');

    updateSelection(input, resultsEl);
}

async function runSearch(input, resultsEl) {
    const query = input.value.trim();
    searchState.query = query;
    searchState.selectedIndex = -1;

    if (query.length < SEARCH_MIN_LENGTH) {
        searchState.controller?.abort();
        searchState.results = [];
        setMessage(resultsEl, '');
        return;
    }

    searchState.controller?.abort();
    searchState.controller = new AbortController();
    setMessage(resultsEl, '搜索中...');

    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
            headers: { Accept: 'application/json' },
            signal: searchState.controller.signal,
        });
        if (!response.ok) throw new Error(`Search failed: ${response.status}`);

        searchState.results = await response.json();
        renderResults(input, resultsEl);
    } catch (error) {
        if (error.name === 'AbortError') return;
        console.error(error);
        searchState.results = [];
        setMessage(resultsEl, '搜索失败，请稍后重试');
    }
}

function scheduleSearch(input, resultsEl) {
    window.clearTimeout(searchState.timer);
    searchState.timer = window.setTimeout(() => runSearch(input, resultsEl), SEARCH_DEBOUNCE_MS);
}

function openSelectedResult(resultsEl) {
    const items = Array.from(resultsEl.querySelectorAll('.search-result'));
    const selected = items[searchState.selectedIndex] || items[0];
    if (selected) {
        window.location.href = selected.href;
    }
}

export function initSearch() {
    const dom = ensureSearchDom();
    if (!dom?.input || !dom?.results) return;

    const { input, results } = dom;
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', results.id);

    input.addEventListener('input', () => scheduleSearch(input, results));
    input.addEventListener('focus', () => {
        if (searchState.results.length) results.classList.add('is-open');
    });
    input.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            input.value = '';
            searchState.results = [];
            searchState.selectedIndex = -1;
            setMessage(results, '');
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (!searchState.results.length) return;
            searchState.selectedIndex = Math.min(searchState.selectedIndex + 1, searchState.results.length - 1);
            updateSelection(input, results);
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            if (!searchState.results.length) return;
            searchState.selectedIndex = Math.max(searchState.selectedIndex - 1, 0);
            updateSelection(input, results);
            return;
        }

        if (event.key === 'Enter') {
            if (searchState.results.length) {
                event.preventDefault();
                openSelectedResult(results);
            }
        }
    });

    document.addEventListener('click', event => {
        if (!event.target.closest('.sidebar-search')) {
            results.classList.remove('is-open');
        }
    });
}
