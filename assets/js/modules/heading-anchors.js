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
    const usedIds = new Set(
        Array.from(document.querySelectorAll('[id]'))
            .map(element => element.id)
            .filter(Boolean)
    );

    document.querySelectorAll('.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4')
        .forEach(heading => {
            if (!heading.id) {
                heading.id = ensureUniqueId(slugifyHeading(heading.textContent), usedIds);
            }
            if (heading.querySelector('.heading-anchor')) return;

            const anchor = document.createElement('a');
            anchor.className = 'heading-anchor';
            anchor.href = `#${heading.id}`;
            anchor.textContent = '#';
            anchor.setAttribute('aria-label', `链接到 ${heading.textContent.trim()}`);
            heading.appendChild(anchor);
        });
}
