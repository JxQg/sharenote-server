const MOBILE_BREAKPOINT = 960;

function isMobileWidth() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
}

function ensureMobileToggle() {
    let toggle = document.getElementById('mobile-nav-toggle');
    if (toggle) return toggle;

    toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'mobile-nav-toggle';
    toggle.className = 'mobile-nav-toggle';
    toggle.setAttribute('aria-label', '打开导航');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<span aria-hidden="true">☰</span>';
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

function setResponsiveBodyClasses() {
    document.body.classList.toggle('is-mobile', isMobileWidth());
    document.body.classList.toggle('is-phone', window.innerWidth <= 640);
}

export function initMobileNavigation() {
    const sidebar = document.querySelector('.nav-sidebar');
    if (!sidebar) return;

    const toggle = ensureMobileToggle();
    const backdrop = ensureBackdrop();
    const tocSidebar = document.querySelector('.toc-sidebar');
    const tocToggle = document.getElementById('mobile-toc-toggle');

    const closeToc = () => {
        tocSidebar?.classList.remove('show');
        tocToggle?.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('is-toc-open');
    };

    const close = () => {
        sidebar.classList.remove('show');
        backdrop.classList.remove('show');
        document.body.classList.remove('is-nav-open');
        toggle.setAttribute('aria-expanded', 'false');
    };

    const open = () => {
        closeToc();
        sidebar.classList.add('show');
        backdrop.classList.add('show');
        document.body.classList.add('is-nav-open');
        toggle.setAttribute('aria-expanded', 'true');
    };

    toggle.addEventListener('click', () => {
        if (sidebar.classList.contains('show')) {
            close();
        } else {
            open();
        }
    });

    backdrop.addEventListener('click', () => {
        close();
        closeToc();
    });

    sidebar.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (link && isMobileWidth()) close();
    });

    window.addEventListener('resize', () => {
        setResponsiveBodyClasses();
        if (!isMobileWidth()) {
            close();
            closeToc();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            close();
            closeToc();
        }
    });

    setResponsiveBodyClasses();
}
