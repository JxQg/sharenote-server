const TREE_STATE_KEY = 'sharenote-doc-tree-state';

function normalizeUrl(value) {
    const path = (value || '/').split('#')[0].split('?')[0].replace(/\.html$/, '').replace(/\/+$/, '');
    return path === '' ? '/index' : path;
}

function getCurrentUrl() {
    return normalizeUrl(window.location.pathname);
}

function loadTreeState() {
    try {
        return JSON.parse(localStorage.getItem(TREE_STATE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveTreeState(state) {
    localStorage.setItem(TREE_STATE_KEY, JSON.stringify(state));
}

function setFolderExpanded(folder, expanded) {
    folder.classList.toggle('collapsed', !expanded);
    folder.querySelector('.folder-header')?.setAttribute('aria-expanded', String(expanded));
}

function createFolderNode(item, state) {
    const li = document.createElement('li');
    li.className = 'tree-item tree-folder';
    li.dataset.path = item.path || item.title;

    const header = document.createElement('button');
    header.type = 'button';
    header.className = 'folder-header';
    header.setAttribute('aria-expanded', String(state[li.dataset.path] !== false));

    const toggle = document.createElement('span');
    toggle.className = 'folder-toggle';
    toggle.setAttribute('aria-hidden', 'true');
    toggle.innerHTML = `
        <svg class="folder-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="m9 18 6-6-6-6"></path>
        </svg>
    `;

    const title = document.createElement('span');
    title.className = 'folder-title';
    title.textContent = item.title;

    header.appendChild(toggle);
    header.appendChild(title);
    li.appendChild(header);

    const children = document.createElement('ul');
    children.className = 'tree-list';
    (item.children || []).forEach(child => {
        children.appendChild(createTreeNode(child, state));
    });
    li.appendChild(children);

    setFolderExpanded(li, state[li.dataset.path] !== false);
    header.addEventListener('click', () => {
        const expanded = li.classList.contains('collapsed');
        setFolderExpanded(li, expanded);
        state[li.dataset.path] = expanded;
        saveTreeState(state);
    });

    return li;
}

function createDocumentNode(item) {
    const li = document.createElement('li');
    li.className = 'tree-item';

    const link = document.createElement('a');
    link.href = item.url;
    link.className = 'tree-item-link';
    link.dataset.path = item.path || item.title;

    const title = document.createElement('span');
    title.className = 'doc-title';
    title.textContent = item.displayTitle || item.title;

    link.appendChild(title);
    li.appendChild(link);

    if (normalizeUrl(item.url) === getCurrentUrl()) {
        li.classList.add('active');
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
    }

    return li;
}

function createTreeNode(item, state) {
    return item.isFolder ? createFolderNode(item, state) : createDocumentNode(item);
}

function expandActiveParents(container) {
    const active = container.querySelector('.tree-item-link.active');
    let current = active?.parentElement;
    while (current) {
        if (current.classList.contains('tree-folder')) {
            setFolderExpanded(current, true);
        }
        current = current.parentElement?.closest('.tree-folder');
    }
}

async function fetchDocTree() {
    const response = await fetch('/api/doc-tree');
    if (!response.ok) throw new Error(`Failed to fetch doc tree: ${response.status}`);
    return response.json();
}

export async function initDocTree() {
    const container = document.getElementById('doc-tree');
    if (!container) return;

    try {
        const data = await fetchDocTree();
        if (!Array.isArray(data) || data.length === 0) {
            container.innerHTML = '<div class="tree-empty">暂无文档</div>';
            return;
        }

        const state = loadTreeState();
        const root = document.createElement('ul');
        root.className = 'tree-list root';
        data.forEach(item => root.appendChild(createTreeNode(item, state)));

        container.innerHTML = '';
        container.appendChild(root);
        expandActiveParents(container);
    } catch (error) {
        console.error(error);
        container.innerHTML = '<div class="tree-empty">文档树加载失败</div>';
    }
}
