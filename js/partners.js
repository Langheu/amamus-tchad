(function () {
    'use strict';

    window.AMAMUS = window.AMAMUS || {};

    const STORAGE_KEY = 'amamus_tchad_partenaires';
    const DEFAULTS = [
        {
            id: 'p1',
            name: "Ministère de l'Éducation Nationale",
            category: 'Institution publique',
            desc: 'Cadre institutionnel et déploiement des actions de santé dans les établissements scolaires.',
            logo: '',
            website: ''
        },
        {
            id: 'p2',
            name: 'Ministère de la Santé Publique & Prévention',
            category: 'Institution publique',
            desc: 'Coordination sanitaire, protocoles de prévention et campagnes de dépistage.',
            logo: '',
            website: ''
        },
        {
            id: 'p3',
            name: 'Ordre National des Médecins du Tchad',
            category: 'Partenaire médical',
            desc: 'Encadrement déontologique, éthique médicale et mobilisation des praticiens.',
            logo: '',
            website: ''
        },
        {
            id: 'p4',
            name: "Associations des Parents d'Élèves (APE)",
            category: "Parents d'élèves (APE)",
            desc: 'Relais familial essentiel pour le suivi de la santé et du bien-être des élèves.',
            logo: '',
            website: ''
        }
    ];

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function getInitials(name) {
        const words = String(name || '').replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).filter(w => w.length > 2);
        if (!words.length) return 'AT';
        if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[1][0]).toUpperCase();
    }

    function getPartners() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try { return JSON.parse(stored); } catch (e) { return DEFAULTS.slice(); }
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULTS));
        return DEFAULTS.slice();
    }

    function savePartners(list) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }

    // Redimensionne proprement un fichier image local en DataURL léger
    function readImageCompressed(file) {
        return new Promise((resolve) => {
            if (!file) return resolve('');
            const reader = new FileReader();
            reader.onload = e => {
                const img = new Image();
                img.onload = () => {
                    const maxSide = 220;
                    let w = img.width;
                    let h = img.height;
                    if (w > maxSide || h > maxSide) {
                        const r = Math.min(maxSide / w, maxSide / h);
                        w = Math.round(w * r);
                        h = Math.round(h * r);
                    }
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/png', 0.88));
                };
                img.onerror = () => resolve('');
                img.src = e.target.result;
            };
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
        });
    }

    const grid = document.getElementById('partnersGrid');
    const toggleBtn = document.getElementById('togglePartnerForm');
    const formWrap = document.getElementById('partnerFormWrap');
    const closeBtn = document.getElementById('closePartnerForm');
    const cancelBtn = document.getElementById('cancelPartnerBtn');
    const form = document.getElementById('partnerForm');

    function renderPartners() {
        if (!grid) return;
        const list = getPartners();
        if (!list.length) {
            grid.innerHTML = '<div class="news-empty" style="grid-column:1/-1;">Aucun partenaire enregistré. Cliquez sur « + Ajouter un partenaire » pour commencer.</div>';
            return;
        }

        grid.innerHTML = list.map(p => {
            const avatar = p.logo
                ? `<div class="partner-logo"><img src="${escapeHtml(p.logo)}" alt="Logo ${escapeHtml(p.name)}"></div>`
                : `<div class="partner-monogram" aria-hidden="true">${escapeHtml(getInitials(p.name))}</div>`;

            const linkHtml = p.website
                ? `<a class="partner-link" href="${escapeHtml(p.website)}" target="_blank" rel="noopener noreferrer">Visiter le site →</a>`
                : '';

            return `
                <article class="partner-card tilt-card reveal">
                    <button type="button" class="partner-remove" data-remove-partner="${escapeHtml(p.id)}" title="Retirer ce partenaire" aria-label="Retirer ${escapeHtml(p.name)}">✕</button>
                    <div class="partner-card-head">
                        ${avatar}
                        <div>
                            <span class="partner-cat">${escapeHtml(p.category)}</span>
                            <h3>${escapeHtml(p.name)}</h3>
                        </div>
                    </div>
                    ${p.desc ? `<p>${escapeHtml(p.desc)}</p>` : ''}
                    ${linkHtml}
                </article>
            `;
        }).join('');

        grid.querySelectorAll('[data-remove-partner]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.removePartner;
                if (!confirm('Retirer ce partenaire de la liste ?')) return;
                savePartners(getPartners().filter(item => item.id !== id));
                renderPartners();
            });
        });

        if (window.AMAMUS.observeReveals) window.AMAMUS.observeReveals();
        if (window.AMAMUS.bindCardTilt) window.AMAMUS.bindCardTilt();
    }

    function setFormOpen(open) {
        if (!formWrap || !toggleBtn) return;
        formWrap.hidden = !open;
        toggleBtn.style.display = open ? 'none' : 'inline-flex';
        if (open) {
            document.getElementById('p-name').focus();
        } else if (form) {
            form.reset();
        }
    }

    if (toggleBtn) toggleBtn.addEventListener('click', () => setFormOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setFormOpen(false));
    if (cancelBtn) cancelBtn.addEventListener('click', () => setFormOpen(false));

    if (form) {
        form.addEventListener('submit', async e => {
            e.preventDefault();
            const fileInput = document.getElementById('p-logo-file');
            const file = fileInput && fileInput.files ? fileInput.files[0] : null;
            const logoData = await readImageCompressed(file);

            const list = getPartners();
            list.push({
                id: 'p_' + Date.now(),
                name: document.getElementById('p-name').value.trim(),
                category: document.getElementById('p-category').value,
                desc: document.getElementById('p-desc').value.trim(),
                website: document.getElementById('p-website').value.trim(),
                logo: logoData
            });
            savePartners(list);
            setFormOpen(false);
            renderPartners();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderPartners);
    } else {
        renderPartners();
    }
})();
