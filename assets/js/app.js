import { initBreadcrumbs } from './modules/breadcrumbs.js';
import { initCallouts } from './modules/callout.js';
import { initCalloutIcons } from './modules/icons.js';
import { initCodeCopy } from './modules/code-copy.js';
import { initDocTree } from './modules/doc-tree.js';
import { initHeadingAnchors } from './modules/heading-anchors.js';
import { initMobileNavigation } from './modules/mobile-nav.js';
import { initSearch } from './modules/search.js';
import { initScrollEnhancements } from './modules/scroll-enhancements.js';
import { initTheme } from './modules/theme.js';
import { initTOC } from './modules/toc.js';

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initBreadcrumbs();
    initCallouts();
    initCalloutIcons();
    initHeadingAnchors();
    initTOC();
    initCodeCopy();
    initDocTree();
    initSearch();
    initMobileNavigation();
    initScrollEnhancements();
});
