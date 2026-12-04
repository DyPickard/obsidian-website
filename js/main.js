document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    initMobileNav();
    initHeaderScroll();
    initFeatureCards();
    initThemePreview();
    initStoreBadgeTracking();
});

function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal, .fade-in');
    if (!elements.length) return;

    if (prefersReducedMotion()) {
        elements.forEach(el => el.classList.add('visible', 'is-visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible', 'is-visible');
                    obs.unobserve(entry.target);
                }
            });
        },
        { root: null, rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    elements.forEach(el => observer.observe(el));
}

function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.site-nav');
    const header = document.querySelector('.site-header');

    if (!toggle || !nav) return;

    const closeNav = () => {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
        nav.classList.remove('is-open');
        document.body.classList.remove('nav-open');
    };

    toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('nav-open', isOpen);
    });

    nav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeNav();
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) closeNav();
    });

    if (header) {
        header.addEventListener('click', e => {
            if (e.target === header && nav.classList.contains('is-open')) closeNav();
        });
    }
}

function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

function initFeatureCards() {
    if (prefersReducedMotion()) return;

    document.querySelectorAll('.feature-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--pointer-x', `${x}%`);
            card.style.setProperty('--pointer-y', `${y}%`);
        });

        card.addEventListener('mouseleave', () => {
            card.style.removeProperty('--pointer-x');
            card.style.removeProperty('--pointer-y');
        });
    });
}

function initThemePreview() {
    const stack = document.querySelector('[data-theme-stack]');
    const chips = document.querySelectorAll('[data-theme-target]');
    if (!stack || !chips.length) return;

    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            const theme = chip.dataset.themeTarget;
            chips.forEach(c => {
                const active = c === chip;
                c.classList.toggle('is-active', active);
                c.setAttribute('aria-pressed', String(active));
            });
            stack.querySelectorAll('[data-theme]').forEach(img => {
                const active = img.dataset.theme === theme;
                img.classList.toggle('is-active', active);
                img.setAttribute('aria-hidden', String(!active));
            });
        });
    });
}

function initStoreBadgeTracking() {
    const fullVersionBadge = document.querySelector('ms-store-badge[productid="9NMRH79RP0F4"]');
    if (!fullVersionBadge) return;

    const handleInteraction = (e) => {
        // Stop click/keydown from propagating down into the shadow DOM and triggering the badge's navigation
        e.stopPropagation();

        const url = 'https://apps.microsoft.com/detail/9NMRH79RP0F4?launch=true&mode=full';

        // Open store link in a new tab synchronously to bypass popup blockers and keep our page active
        const newWindow = window.open(url, '_blank');
        if (newWindow) {
            newWindow.opener = null;
        }

        if (typeof gtag === 'function') {
            // Generate a unique transaction ID to satisfy Google Ads requirements for Purchase conversions
            const transactionId = 'tr_ms_' + Date.now() + '_' + Math.floor(Math.random() * 1000000);
            gtag('event', 'conversion', {
                'send_to': 'AW-18257318529/89-QCKTh1MIcEIGl4oFE',
                'value': 1.0,
                'currency': 'CAD',
                'transaction_id': transactionId
            });
        }
    };

    // Use capture phase to intercept before the web component handles the event in shadow DOM
    fullVersionBadge.addEventListener('click', handleInteraction, true);
    fullVersionBadge.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            handleInteraction(e);
        }
    }, true);
}
