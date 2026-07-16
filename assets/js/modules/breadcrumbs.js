function splitDisplayPath(value) {
    return value
        .toString()
        .replace(/\\/g, '/')
        .split('/')
        .map(part => part.trim())
        .filter(Boolean);
}

function appendSeparator(container) {
    const separator = document.createElement('span');
    separator.className = 'separator';
    separator.textContent = '/';
    container.appendChild(separator);
}

export function initBreadcrumbs() {
    const container = document.querySelector('.breadcrumbs');
    if (!container) return;

    const currentText = container.querySelector('.current')?.textContent || document.title || '';
    const parts = splitDisplayPath(currentText);
    if (!parts.length) return;

    container.innerHTML = '';
    container.setAttribute('aria-label', '当前位置');

    const home = document.createElement('a');
    home.href = '/';
    home.className = 'home-link';
    home.textContent = '首页';
    container.appendChild(home);

    const isIndexPage = (window.location.pathname === '/' || window.location.pathname === '/index') &&
        (parts[0] === '首页' || parts[0].toLowerCase() === 'index');
    if (isIndexPage) return;

    parts.forEach((part, index) => {
        appendSeparator(container);

        const crumb = document.createElement('span');
        crumb.className = index === parts.length - 1 ? 'current' : 'folder';
        crumb.textContent = part;
        container.appendChild(crumb);
    });
}
