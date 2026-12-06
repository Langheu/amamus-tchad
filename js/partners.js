(function () {
    'use strict';

    window.AMAMUS = window.AMAMUS || {};

    const PARTNERS = [
        {
            id: 'p1',
            name: "Ministère de l'Éducation Nationale",
            category: 'Institution publique',
            desc: "Cadre institutionnel, autorisations d'accès et déploiement concerté des actions de santé dans les établissements scolaires."
        },
        {
            id: 'p2',
            name: 'Ministère de la Santé Publique & Prévention',
            category: 'Institution publique',
            desc: 'Alignement sanitaire, protocoles nationaux de prévention, vaccination et orientation vers les structures agréées.'
        },
        {
            id: 'p3',
            name: 'Ordre National des Médecins du Tchad',
            category: 'Partenaire médical',
            desc: 'Encadrement déontologique, validation scientifique des actions et mobilisation des médecins praticiens.'
        },
        {
            id: 'p4',
            name: "Associations des Parents d'Élèves (APE)",
            category: 'Communauté éducative',
            desc: 'Relais familial essentiel pour la sensibilisation, le consentement parental et le suivi des élèves orientés.'
        },
        {
            id: 'p5',
            name: "Établissements Pilotes de N'Djamena",
            category: 'Milieu scolaire',
            desc: "Écoles, collèges et lycées accueillant les programmes pilotes de premiers secours, d'hygiène et de dépistage."
        }
    ];

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getInitials(name) {
        const words = String(name || '')
            .replace(/[^\p{L}\s]/gu, ' ')
            .trim()
            .split(/\s+/)
            .filter(w => w.length > 2);
        if (!words.length) return 'AT';
        if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    }

    function renderPartners() {
        const grid = document.getElementById('partnersGrid') || document.getElementById('partnersContainer');
        if (!grid) return;

        grid.innerHTML = PARTNERS.map(p => `
            <article class="partner-card tilt-card reveal">
                <div class="partner-card-head">
                    <div class="partner-monogram" aria-hidden="true">${escapeHtml(getInitials(p.name))}</div>
                    <div>
                        <span class="partner-cat">${escapeHtml(p.category)}</span>
                        <h3>${escapeHtml(p.name)}</h3>
                    </div>
                </div>
                <p>${escapeHtml(p.desc)}</p>
            </article>
        `).join('');

        if (window.AMAMUS.observeReveals) window.AMAMUS.observeReveals();
        if (window.AMAMUS.bindCardTilt) window.AMAMUS.bindCardTilt();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderPartners);
    } else {
        renderPartners();
    }
})();
