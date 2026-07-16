function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    document.documentElement.classList.add('scroll-animations-enabled');

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target);
        });
    }, {
        root: null,
        rootMargin: '0px 0px -100px 0px',
        threshold: 0.1
    });

    document.querySelectorAll(
        '.markdown-body h1, .markdown-body h2, .markdown-body h3, ' +
        '.markdown-body p, .markdown-body ul, .markdown-body ol, ' +
        '.markdown-body blockquote, .markdown-body pre, ' +
        '.markdown-body table, .markdown-body .callout'
    ).forEach(element => observer.observe(element));
}

function initScrollProgress() {
    if (document.querySelector('.scroll-progress')) return;

    const progress = document.createElement('div');
    progress.className = 'scroll-progress';

    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    progress.appendChild(bar);
    document.body.appendChild(progress);

    const updateProgress = () => {
        const viewportHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollableHeight = documentHeight - viewportHeight;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const percent = scrollableHeight > 0 ? (scrollTop / scrollableHeight) * 100 : 0;
        bar.style.width = `${Math.min(Math.max(percent, 0), 100)}%`;
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        window.requestAnimationFrame(() => {
            updateProgress();
            ticking = false;
        });
        ticking = true;
    }, { passive: true });

    window.addEventListener('resize', updateProgress);
    updateProgress();
}

function initBackToTop() {
    if (document.querySelector('.back-to-top')) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'back-to-top';
    button.textContent = '↑';
    button.setAttribute('aria-label', '返回顶部');
    document.body.appendChild(button);

    const updateVisibility = () => {
        button.classList.toggle('show', window.pageYOffset > 200);
    };

    button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        window.requestAnimationFrame(() => {
            updateVisibility();
            ticking = false;
        });
        ticking = true;
    }, { passive: true });

    updateVisibility();
}

export function initScrollEnhancements() {
    initScrollAnimations();
    initScrollProgress();
    initBackToTop();
}
