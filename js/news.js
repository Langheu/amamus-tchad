(function () {
    'use strict';

    window.AMAMUS = window.AMAMUS || {};

    const STORAGE_KEY = 'amamus_tchad_actualites';
    const LEGACY_KEY = 'amasi_actualites';
    const DEFAULTS = [
        {
            id: 'd1',
            date: '12 novembre 2025',
            title: 'Campagne de dépistage visuel dans trois établissements',
            excerpt: 'Nos médecins ont réalisé un dépistage auprès de 400 élèves, avec orientation des cas nécessitant un suivi spécialisé.',
            image: 'images/actu-depistage-visuel.jpg'
        },
        {
            id: 'd2',
            date: '28 octobre 2025',
            title: 'Atelier santé mentale et sensibilisation en milieu scolaire',
            excerpt: 'Une intervention sur la gestion du stress, le secours et la prévention du harcèlement, menée auprès de 6 classes.',
            image: 'images/actu-atelier-mental.jpg'
        },
        {
            id: 'd3',
            date: '5 octobre 2025',
            title: "Assemblée générale annuelle d'AMAMUS-TCHAD",
            excerpt: "Retour sur les actions de sensibilisation et de secours menées cette année et présentation des orientations à venir.",
            image: 'images/actu-assemblee-generale.jpg'
        }
    ];

    const DEFAULT_IMAGES_BY_ID = {
        d1: 'images/actu-depistage-visuel.jpg',
        d2: 'images/actu-atelier-mental.jpg',
        d3: 'images/actu-assemblee-generale.jpg'
    };

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function getItems() {
        let stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            const legacy = localStorage.getItem(LEGACY_KEY);
            if (legacy) {
                stored = legacy.replace(/AMASI/g, 'AMAMUS-TCHAD');
                localStorage.setItem(STORAGE_KEY, stored);
            }
        }
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                let migrated = false;
                parsed.forEach(item => {
                    if (DEFAULT_IMAGES_BY_ID[item.id] && (!item.image || item.image.startsWith('https://images.unsplash.com/'))) {
                        item.image = DEFAULT_IMAGES_BY_ID[item.id];
                        migrated = true;
                    }
                    if (item.title && item.title.includes('AMASI')) {
                        item.title = item.title.replace(/AMASI/g, 'AMAMUS-TCHAD');
                        migrated = true;
                    }
                });
                if (migrated) saveItems(parsed);
                return parsed;
            } catch (e) {
                return DEFAULTS.slice();
            }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULTS));
        return DEFAULTS.slice();
    }

    function saveItems(items) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function renderPublicNews() {
        const items = getItems();
        const container = document.getElementById('newsContainer');
        if (!container) return;
        if (!items.length) {
            container.innerHTML = '<div class="news-empty" style="grid-column:1/-1;">Aucune actualité pour le moment.</div>';
            return;
        }
        container.innerHTML = items.map(n => `
      <article class="news tilt-card">
        <div class="news-img">
          <img src="${n.image || 'images/actu-assemblee-generale.jpg'}" alt="${escapeHtml(n.title)}">
        </div>
        <div class="news-body">
          <div class="news-date">${escapeHtml(n.date)}</div>
          <h3>${escapeHtml(n.title)}</h3>
          <p>${escapeHtml(n.excerpt)}</p>
        </div>
      </article>
    `).join('');

        if (window.AMAMUS.observeReveals) {
            window.AMAMUS.observeReveals();
        }
        if (window.AMAMUS.bindCardTilt) {
            window.AMAMUS.bindCardTilt();
        }
    }

    window.AMAMUS.news = {
        getItems,
        saveItems,
        escapeHtml,
        renderPublicNews
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderPublicNews);
    } else {
        renderPublicNews();
    }
})();
