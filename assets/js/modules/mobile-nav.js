const MOBILE_BREAKPOINT = 768;

function isMobileWidth() {
    return window.innerWidth <= MOBILE_BREAKPOINT;
}

function setResponsiveBodyClasses() {
    document.body.classList.toggle('is-mobile', isMobileWidth());
    document.body.classList.toggle('is-phone', isMobileWidth());
}

export function initMobileNavigation() {
    const toggle = document.getElementById('mobile-nav-toggle');
    const sidebar = document.querySelector('.nav-sidebar');
    const backdrop = document.getElementById('mobileNavBackdrop') || document.querySelector('.mobile-nav-backdrop');

    if (!sidebar) return;

    const close = () => {
        sidebar.classList.remove('show');
        backdrop?.classList.remove('show');
        document.body.classList.remove('is-nav-open');
        toggle?.setAttribute('aria-expanded', 'false');
    };

    const open = () => {
        sidebar.classList.add('show');
        backdrop?.classList.add('show');
        document.body.classList.add('is-nav-open');
        toggle?.setAttribute('aria-expanded', 'true');
    };

    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.addEventListener('click', () => {
        if (sidebar.classList.contains('show')) {
            close();
        } else {
            open();
        }
    });

    backdrop?.addEventListener('click', close);

    sidebar.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (link && isMobileWidth()) close();
    });

    window.addEventListener('resize', () => {
        setResponsiveBodyClasses();
        if (!isMobileWidth()) close();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') close();
    });

    setResponsiveBodyClasses();
}
