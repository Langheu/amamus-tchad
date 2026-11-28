(function () {
    'use strict';

    window.AMAMUS = window.AMAMUS || {};

    const header = document.getElementById('header');
    const burger = document.getElementById('burger');
    const navList = document.getElementById('navList');
    const heroContent = document.querySelector('.hero-content');
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* --------------------------------------------------------
       BARRE DE PROGRESSION + BOUTON RETOUR EN HAUT
       -------------------------------------------------------- */
    let progressBar = null;
    let backToTop = null;

    if (!reducedMotion) {
        progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.prepend(progressBar);
    }

    backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.type = 'button';
    backToTop.setAttribute('aria-label', 'Retour en haut');
    backToTop.textContent = '↑';
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    document.body.appendChild(backToTop);

    /* --------------------------------------------------------
       PILULE GLISSANTE INTERACTIVE DU MENU (HEADER NAV)
       -------------------------------------------------------- */
    function setupNavIndicator() {
        if (!navList || reducedMotion) return;
        const links = Array.from(navList.querySelectorAll('a'));
        if (!links.length) return;

        const indicator = document.createElement('span');
        indicator.className = 'nav-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        navList.prepend(indicator);
        navList.classList.add('has-indicator');

        let activeLink = navList.querySelector('a.active') || null;

        function moveTo(target, isHover) {
            if (!target || window.innerWidth <= 960) {
                indicator.style.opacity = '0';
                return;
            }
            const ulRect = navList.getBoundingClientRect();
            const linkRect = target.getBoundingClientRect();
            const left = linkRect.left - ulRect.left;
            indicator.style.opacity = '1';
            indicator.style.width = `${linkRect.width}px`;
            indicator.style.transform = `translate3d(${left}px, 0, 0)`;
            indicator.classList.toggle('hovering', Boolean(isHover && target !== activeLink));

            links.forEach(a => a.classList.toggle('is-highlighted', a === target));
        }

        // Positionnement initial (sans transition brusque au 1er rendu)
        indicator.style.transition = 'none';
        if (activeLink) {
            moveTo(activeLink, false);
        } else {
            indicator.style.opacity = '0';
        }
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                indicator.style.transition = '';
            });
        });

        links.forEach(link => {
            link.addEventListener('mouseenter', () => moveTo(link, true));
            link.addEventListener('focus', () => moveTo(link, true));
        });

        navList.addEventListener('mouseleave', () => {
            if (activeLink) {
                moveTo(activeLink, false);
            } else {
                indicator.style.opacity = '0';
                links.forEach(a => a.classList.remove('is-highlighted'));
            }
        });

        window.addEventListener('resize', () => {
            if (activeLink) moveTo(activeLink, false);
        }, { passive: true });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => {
                if (activeLink) moveTo(activeLink, false);
            });
        }
    }

    /* --------------------------------------------------------
       HEADER + PARALLAXE DOUCE + PROGRESSION AU SCROLL
       -------------------------------------------------------- */
    let ticking = false;
    function updateOnScroll() {
        const y = window.scrollY || window.pageYOffset;

        if (header) {
            if (y > 40) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }

        if (backToTop) {
            backToTop.classList.toggle('visible', y > 380);
        }

        if (progressBar) {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const ratio = docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0;
            progressBar.style.transform = `scaleX(${ratio})`;
        }

        if (heroContent && !reducedMotion && y < window.innerHeight) {
            const shift = y * 0.22;
            const fade = Math.max(1 - y / (window.innerHeight * 0.85), 0);
            heroContent.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
            heroContent.style.opacity = fade.toFixed(3);
        }

        ticking = false;
    }

    function onScroll() {
        if (!ticking) {
            window.requestAnimationFrame(updateOnScroll);
            ticking = true;
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    /* --------------------------------------------------------
       BURGER : menu mobile animé
       -------------------------------------------------------- */
    function closeBurger() {
        if (!navList || !burger) return;
        navList.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
    }

    if (burger && navList) {
        burger.addEventListener('click', () => {
            const isOpen = navList.classList.toggle('open');
            burger.classList.toggle('open', isOpen);
            burger.setAttribute('aria-expanded', String(isOpen));
        });

        navList.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeBurger);
        });
    }

    /* --------------------------------------------------------
       INCLINAISON 3D DOUCE & HALO SUR LES CARTES (.tilt-card)
       -------------------------------------------------------- */
    function bindCardTilt() {
        if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

        document.querySelectorAll('.tilt-card').forEach(card => {
            if (card.dataset.tiltBound) return;
            card.dataset.tiltBound = '1';

            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const px = (x / rect.width) - 0.5;
                const py = (y / rect.height) - 0.5;
                const rotX = (-py * 6).toFixed(2);
                const rotY = (px * 6).toFixed(2);

                card.style.setProperty('--mx', `${x.toFixed(0)}px`);
                card.style.setProperty('--my', `${y.toFixed(0)}px`);
                card.style.transform = `perspective(900px) translateY(-7px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }
    window.AMAMUS.bindCardTilt = bindCardTilt;

    /* --------------------------------------------------------
       TRANSITIONS FLUIDES ENTRE LES PAGES
       -------------------------------------------------------- */
    function setupPageTransitions() {
        if (reducedMotion) return;

        window.addEventListener('pageshow', () => {
            document.body.classList.remove('page-leaving');
        });

        document.querySelectorAll('a[href]').forEach(link => {
            link.addEventListener('click', e => {
                const href = link.getAttribute('href');
                if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
                if (link.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

                const targetUrl = new URL(href, window.location.href);
                if (targetUrl.origin !== window.location.origin && window.location.protocol !== 'file:') return;
                if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) return;

                if ('onpagereveal' in window) return;

                e.preventDefault();
                closeBurger();
                document.body.classList.add('page-leaving');
                setTimeout(() => {
                    window.location.href = href;
                }, 220);
            });
        });
    }

    /* --------------------------------------------------------
       REVEAL EN CASCADE ÉTENDU SUR TOUTES LES SECTIONS
       -------------------------------------------------------- */
    function enrichAutoReveals() {
        const autoSelectors = [
            '.list-check li',
            '.info-item',
            '#contactForm .field',
            '.legal h3',
            '.legal p',
            '.legal ul',
            '.foot-grid > div'
        ];
        document.querySelectorAll(autoSelectors.join(',')).forEach(el => {
            el.classList.add('reveal');
        });
    }

    function assignStaggerDelays() {
        const groups = document.querySelectorAll('.cards, .principles-grid, .news-grid, .advice-grid, .stats-grid, .org-grid, .partners-grid, .list-check, .contact-info, #contactForm, .foot-grid');
        groups.forEach(group => {
            const children = group.querySelectorAll(':scope > .reveal, :scope > .news');
            children.forEach((child, idx) => {
                const delay = (idx % 4) * 85;
                child.style.setProperty('--stagger', `${delay}ms`);
            });
        });
    }

    let observer;
    function observeReveals() {
        enrichAutoReveals();
        assignStaggerDelays();

        if (observer) observer.disconnect();
        observer = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('in');
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        document.querySelectorAll('.reveal, .news').forEach(el => {
            observer.observe(el);
        });
    }

    window.AMAMUS.observeReveals = observeReveals;

    /* --------------------------------------------------------
       VIDÉO : ne pas masquer le poster si une <source> échoue
       -------------------------------------------------------- */
    document.querySelectorAll('.hero-video').forEach(v => {
        const sources = v.querySelectorAll('source');
        const lastSource = sources[sources.length - 1];
        if (lastSource) {
            lastSource.addEventListener('error', () => {
                v.removeAttribute('autoplay');
            });
        }
    });

    /* --------------------------------------------------------
       CONTACT : soumission du formulaire (démo)
       -------------------------------------------------------- */
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', e => {
            e.preventDefault();
            alert('Merci, votre message a bien été transmis à AMAMUS-TCHAD (démo).');
            contactForm.reset();
        });
    }

    /* --------------------------------------------------------
       INITIALISATION
       -------------------------------------------------------- */
    function init() {
        setupNavIndicator();
        updateOnScroll();
        observeReveals();
        bindCardTilt();
        setupPageTransitions();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
