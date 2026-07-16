const ICON_SYMBOLS = {
    info: 'i',
    lightbulb: '!',
    'clipboard-list': '=',
    'check-square': '✓',
    'check-circle': '✓',
    'help-circle': '?',
    'alert-triangle': '!',
    'x-octagon': '×',
    zap: '!',
    'x-circle': '×',
    bug: '!',
    list: '=',
    quote: '"'
};

export function getIconSymbol(name) {
    return ICON_SYMBOLS[name] || '•';
}

export function initCalloutIcons() {
    document.querySelectorAll('[data-share-note-lucide]').forEach(icon => {
        if (icon.classList.contains('callout-icon-fallback')) {
            icon.textContent = icon.textContent || getIconSymbol(icon.dataset.shareNoteLucide);
            return;
        }

        const fallback = document.createElement('span');
        fallback.className = 'callout-icon-fallback';
        fallback.dataset.shareNoteLucide = icon.dataset.shareNoteLucide;
        fallback.textContent = getIconSymbol(icon.dataset.shareNoteLucide);
        fallback.setAttribute('aria-hidden', 'true');
        icon.replaceWith(fallback);
    });
}
