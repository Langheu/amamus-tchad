(function () {
    'use strict';

    /* --------------------------------------------------------
       FILTRES ANIMÉS DES RÉALISATIONS
       -------------------------------------------------------- */
    const pills = document.querySelectorAll('.filter-pill');
    const cards = document.querySelectorAll('#realisationsGrid .advice-card');

    if (pills.length && cards.length) {
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                const filter = pill.dataset.filter || 'all';
                pills.forEach(p => p.classList.toggle('active', p === pill));

                let visibleIdx = 0;
                cards.forEach(card => {
                    const match = filter === 'all' || card.dataset.category === filter;
                    if (match) {
                        card.classList.remove('is-hidden');
                        card.style.animation = 'none';
                        void card.offsetWidth;
                        card.style.animation = `advicePop .48s cubic-bezier(.16, 1, .3, 1) ${(visibleIdx * 65)}ms both`;
                        visibleIdx++;
                    } else {
                        card.classList.add('is-hidden');
                    }
                });
            });
        });
    }

    /* --------------------------------------------------------
       COMPTEURS D'IMPACT ANIMÉS AU DÉFILEMENT
       -------------------------------------------------------- */
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function animateCounter(el) {
        const target = parseInt(el.dataset.count, 10) || 0;
        if (reducedMotion) {
            el.textContent = target.toLocaleString('fr-FR');
            return;
        }
        const duration = 1400;
        const start = performance.now();

        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased);
            el.textContent = val.toLocaleString('fr-FR');
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.35 });

    counters.forEach(c => obs.observe(c));
})();
