function getScrollContainer() {
    return document.querySelector('.content') || document.scrollingElement || document.documentElement;
}

function getScrollMetrics(container) {
    if (container === document.scrollingElement || container === document.documentElement) {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        return { scrollTop, scrollableHeight };
    }

    return {
        scrollTop: container.scrollTop,
        scrollableHeight: container.scrollHeight - container.clientHeight,
    };
}

function initScrollProgress(container) {
    if (document.querySelector('.scroll-progress')) return;

    const progress = document.createElement('div');
    progress.className = 'scroll-progress';

    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    progress.appendChild(bar);
    document.body.appendChild(progress);

    const updateProgress = () => {
        const { scrollTop, scrollableHeight } = getScrollMetrics(container);
        const percent = scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0;
        bar.style.width = `${Math.min(Math.max(percent, 0), 100)}%`;
    };

    container.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
}

function initBackToTop(container) {
    if (document.querySelector('.back-to-top')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.textContent = '↑';
    button.setAttribute('aria-label', '返回顶部');
    document.body.appendChild(button);

    const updateVisibility = () => {
        const { scrollTop } = getScrollMetrics(container);
        button.classList.toggle('show', scrollTop > 240);
    };

    button.addEventListener('click', () => {
        if (container === document.scrollingElement || container === document.documentElement) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            container.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    container.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
}

export function initScrollEnhancements() {
    const container = getScrollContainer();
    initScrollProgress(container);
    initBackToTop(container);
}
