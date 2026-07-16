const TOC_CONFIG = {
    contentSelector: '.markdown-body',
    headingSelector: 'h1, h2, h3, h4',
    ignoreSelector: '.no-toc',
    scrollContainerSelector: '.content',
    scrollOffset: 24,
};

let headingPositions = [];
let tocLinks = [];
let tocSidebar = null;
let tocContainer = null;
let scrollContainer = null;

function getHeadingLevel(heading) {
    return parseInt(heading.tagName.charAt(1), 10);
}

function getHeadingTitle(heading) {
    const clone = heading.cloneNode(true);
    clone.querySelectorAll('.heading-anchor').forEach(anchor => anchor.remove());
    return clone.textContent.trim();
}

function getScrollContainer() {
    return document.querySelector(TOC_CONFIG.scrollContainerSelector) || document.scrollingElement || document.documentElement;
}

function getScrollTop() {
    return scrollContainer === document.scrollingElement || scrollContainer === document.documentElement
        ? window.scrollY
        : scrollContainer.scrollTop;
}

function scrollToTop(top, behavior = 'smooth') {
    if (scrollContainer === document.scrollingElement || scrollContainer === document.documentElement) {
        window.scrollTo({ top, behavior });
        return;
    }
    scrollContainer.scrollTo({ top, behavior });
}

function getHeadingTop(heading) {
    if (scrollContainer === document.scrollingElement || scrollContainer === document.documentElement) {
        return heading.getBoundingClientRect().top + window.scrollY;
    }

    const containerRect = scrollContainer.getBoundingClientRect();
    const headingRect = heading.getBoundingClientRect();
    return headingRect.top - containerRect.top + scrollContainer.scrollTop;
}

function buildTocTree(headings) {
    const toc = [];
    const stack = [{ level: 0, children: toc }];

    headings.forEach(heading => {
        const node = {
            title: getHeadingTitle(heading),
            id: heading.id,
            level: getHeadingLevel(heading),
            children: [],
        };

        while (stack.length > 1 && stack[stack.length - 1].level >= node.level) {
            stack.pop();
        }

        stack[stack.length - 1].children.push(node);
        stack.push(node);
    });

    return toc;
}

function renderTocList(items, depth = 1) {
    const list = document.createElement('ul');
    list.className = depth === 1 ? 'toc-list' : 'toc-sublist';

    items.forEach(item => {
        const li = document.createElement('li');
        li.className = `toc-item depth-${depth}`;

        const link = document.createElement('a');
        link.href = `#${item.id}`;
        link.className = `toc-link level-${Math.min(item.level, 4)}`;
        link.dataset.targetId = item.id;
        link.textContent = item.title;

        link.addEventListener('click', event => {
            event.preventDefault();
            const target = document.getElementById(item.id);
            if (!target) return;

            scrollToTop(Math.max(getHeadingTop(target) - TOC_CONFIG.scrollOffset, 0));
            history.pushState(null, '', `#${item.id}`);
            setActiveLink(item.id);

            if (window.innerWidth <= 960) {
                closeMobileToc();
            }
        });

        li.appendChild(link);
        if (item.children.length) {
            li.appendChild(renderTocList(item.children, depth + 1));
        }
        list.appendChild(li);
    });

    return list;
}

function setActiveLink(id) {
    tocLinks.forEach(link => {
        const active = link.dataset.targetId === id;
        link.classList.toggle('active', active);
        if (active) {
            link.setAttribute('aria-current', 'true');
            link.scrollIntoView({ block: 'nearest' });
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

function buildHeadingPositions() {
    const headings = Array.from(document.querySelectorAll(`${TOC_CONFIG.contentSelector} ${TOC_CONFIG.headingSelector}`))
        .filter(heading => !heading.closest(TOC_CONFIG.ignoreSelector));

    headingPositions = headings.map(heading => ({
        id: heading.id,
        top: Math.max(getHeadingTop(heading) - TOC_CONFIG.scrollOffset - 8, 0),
    }));
}

function updateActiveHeading() {
    if (!headingPositions.length) return;

    const currentTop = getScrollTop();
    let current = headingPositions[0];
    for (const heading of headingPositions) {
        if (currentTop >= heading.top) {
            current = heading;
        } else {
            break;
        }
    }
    setActiveLink(current.id);
}

function closeMobileToc() {
    tocSidebar?.classList.remove('show');
    document.body.classList.remove('is-toc-open');
    document.getElementById('mobile-toc-toggle')?.setAttribute('aria-expanded', 'false');
    if (!document.body.classList.contains('is-nav-open')) {
        document.getElementById('mobileNavBackdrop')?.classList.remove('show');
    }
}

function ensureMobileTocToggle() {
    let toggle = document.getElementById('mobile-toc-toggle');
    if (toggle) return toggle;

    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'mobile-toc-toggle';
    toggle.className = 'mobile-toc-toggle';
    toggle.setAttribute('aria-label', '打开目录');
    toggle.setAttribute('aria-controls', 'toc');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span aria-hidden="true">#</span>';
    document.body.appendChild(toggle);
    return toggle;
}

function ensureBackdrop() {
    let backdrop = document.getElementById('mobileNavBackdrop') || document.querySelector('.mobile-nav-backdrop');
    if (backdrop) return backdrop;

    backdrop = document.createElement('div');
    backdrop.id = 'mobileNavBackdrop';
    backdrop.className = 'mobile-nav-backdrop';
    document.body.appendChild(backdrop);
    return backdrop;
}

function bindMobileToc() {
    const toggle = ensureMobileTocToggle();
    const backdrop = ensureBackdrop();
    if (!tocSidebar) return;

    toggle.addEventListener('click', () => {
        const willOpen = !tocSidebar.classList.contains('show');
        document.querySelector('.nav-sidebar')?.classList.remove('show');
        document.getElementById('mobile-nav-toggle')?.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('is-nav-open');
        tocSidebar.classList.toggle('show', willOpen);
        document.body.classList.toggle('is-toc-open', willOpen);
        toggle.setAttribute('aria-expanded', String(willOpen));
        backdrop.classList.toggle('show', willOpen);
    });

    backdrop.addEventListener('click', closeMobileToc);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMobileToc();
    });
}

export function initTOC() {
    const content = document.querySelector(TOC_CONFIG.contentSelector);
    tocSidebar = document.querySelector('.toc-sidebar');
    tocContainer = document.getElementById('toc');
    scrollContainer = getScrollContainer();

    if (!content || !tocContainer) return;

    const headings = Array.from(content.querySelectorAll(TOC_CONFIG.headingSelector))
        .filter(heading => heading.id && !heading.closest(TOC_CONFIG.ignoreSelector));

    tocContainer.innerHTML = '';
    if (!headings.length) {
        tocSidebar?.classList.add('is-empty');
        document.getElementById('mobile-toc-toggle')?.setAttribute('hidden', '');
        return;
    }

    tocSidebar?.classList.remove('is-empty');
    tocContainer.appendChild(renderTocList(buildTocTree(headings)));
    tocLinks = Array.from(tocContainer.querySelectorAll('.toc-link'));

    buildHeadingPositions();

    let ticking = false;
    scrollContainer.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
            updateActiveHeading();
            ticking = false;
        });
    }, { passive: true });

    window.addEventListener('resize', () => {
        buildHeadingPositions();
        updateActiveHeading();
    });

    bindMobileToc();
    updateActiveHeading();

    if (window.location.hash) {
        const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
        if (target) {
            window.requestAnimationFrame(() => {
                scrollToTop(Math.max(getHeadingTop(target) - TOC_CONFIG.scrollOffset, 0), 'auto');
                setActiveLink(target.id);
            });
        }
    }
}
