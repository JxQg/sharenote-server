const HEADING_SELECTOR = '.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4';

function getHeadingTitle(heading) {
    const clone = heading.cloneNode(true);
    clone.querySelectorAll('.heading-anchor').forEach(anchor => anchor.remove());
    return clone.textContent.trim();
}

function slugifyHeading(text) {
    return text
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^\w\u4e00-\u9fff\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
}

function ensureUniqueId(baseId, usedIds) {
    let id = baseId;
    let index = 2;
    while (usedIds.has(id)) {
        id = `${baseId}-${index++}`;
    }
    usedIds.add(id);
    return id;
}

export function initHeadingAnchors() {
    const headings = Array.from(document.querySelectorAll(HEADING_SELECTOR));
    const headingIds = new Set(headings.map(heading => heading.id).filter(Boolean));
    const usedIds = new Set(
        Array.from(document.querySelectorAll('[id]'))
            .map(element => element.id)
            .filter(id => id && !headingIds.has(id))
    );

    headings.forEach(heading => {
        const title = getHeadingTitle(heading);
        if (heading.id) {
            heading.id = ensureUniqueId(heading.id, usedIds);
        } else {
            heading.id = ensureUniqueId(slugifyHeading(title), usedIds);
        }

        if (heading.querySelector('.heading-anchor')) return;

        const anchor = document.createElement('a');
        anchor.className = 'heading-anchor';
        anchor.href = `#${heading.id}`;
        anchor.textContent = '#';
        anchor.setAttribute('aria-label', `链接到 ${title}`);
        heading.appendChild(anchor);
    });
}
