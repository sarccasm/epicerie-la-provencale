(() => {
  'use strict';

  /* ---------- Contenu de démonstration (à remplacer par l'assortiment réel) ---------- */
  const RAYONS = [
    { id: 'salee', nom: 'Épicerie salée', desc: 'Olives, tartinades et pâtes pour l’apéritif ou le dîner.', alt: 'Olives, tartinade et huile dans des coupelles, avec du pain tranché' },
    { id: 'douceurs', nom: 'Douceurs & biscuits', desc: 'Miel, confiture et biscuits à partager.', alt: 'Biscuits croquants aux amandes rangés sur un plateau' },
    { id: 'huiles', nom: 'Huiles & condiments', desc: 'De quoi relever une salade ou un plat mijoté.', alt: 'Bouteille d’huile dorée avec un bec verseur' },
    { id: 'boissons', nom: 'Boissons sans alcool', desc: 'Limonades et jus, à servir bien frais.', alt: 'Verres et carafe de citronnade au soleil' },
    { id: 'quotidien', nom: 'Produits du quotidien', desc: 'Les essentiels qui dépannent toute la semaine.', alt: 'Pain, bouteille de lait, pommes et œufs sur une nappe bleue' },
    { id: 'cadeaux', nom: 'Idées cadeaux', desc: 'Des attentions gourmandes à offrir ou à s’offrir.', alt: 'Paquet en papier kraft décoré d’une branche verte' }
  ];
  // prix en centimes
  const PRODUITS = [
    { id: 'huile-olive', nom: 'Huile d’olive vierge extra', desc: 'Pour les salades, les légumes grillés et le pain.', format: '50 cl', prix: 1190, r: ['huiles', 'cadeaux'], alt: 'Carafe d’huile d’olive entourée d’olives et de feuilles' },
    { id: 'tapenade', nom: 'Tapenade verte aux herbes', desc: 'À tartiner sur du pain grillé à l’apéritif.', format: '90 g', prix: 490, r: ['salee'], alt: 'Bol de préparation verte aux herbes et à l’huile d’olive' },
    { id: 'olives', nom: 'Olives vertes', desc: 'Charnues, à poser simplement sur la table.', format: '200 g', prix: 450, r: ['salee'], alt: 'Olives vertes dans des coupelles en céramique' },
    { id: 'miel', nom: 'Miel de fleurs', desc: 'Doux et doré, pour les tartines et les infusions.', format: '250 g', prix: 790, r: ['douceurs', 'cadeaux'], alt: 'Pot de miel ouvert avec une cuillère à miel' },
    { id: 'confiture', nom: 'Confiture d’abricot', desc: 'Un goût de fruit mûr pour le petit-déjeuner.', format: '320 g', prix: 520, r: ['douceurs', 'quotidien'], alt: 'Bocal de confiture d’abricot et abricots frais' },
    { id: 'croquants', nom: 'Croquants aux amandes', desc: 'Des biscuits secs à tremper dans le café.', format: '200 g', prix: 560, r: ['douceurs', 'cadeaux'], alt: 'Croquants aux amandes empilés sur une planche' },
    { id: 'spaghetti', nom: 'Spaghetti', desc: 'Des pâtes sèches, la base d’un dîner prêt en dix minutes.', format: '500 g', prix: 290, r: ['salee', 'quotidien'], alt: 'Spaghetti dans un bocal et nids de pâtes sèches' },
    { id: 'epices', nom: 'Assortiment d’épices', desc: 'Six épices pour varier les plats de tous les jours.', format: '6 × 20 g', prix: 990, r: ['huiles', 'cadeaux'], alt: 'Cuillères garnies d’épices de couleurs différentes' },
    { id: 'limonade', nom: 'Limonade au citron', desc: 'Pétillante et acidulée, avec quelques glaçons.', format: '75 cl', prix: 380, r: ['boissons'], alt: 'Verre de limonade avec des rondelles de citron et de la menthe' },
    { id: 'jus-orange', nom: 'Jus d’orange', desc: 'Pour le petit-déjeuner ou la pause de l’après-midi.', format: '1 l', prix: 420, r: ['boissons', 'quotidien'], alt: 'Bouteille de jus d’orange posée au milieu d’agrumes coupés' },
    { id: 'cafe', nom: 'Café en grains', desc: 'À moudre au dernier moment.', format: '250 g', prix: 690, r: ['quotidien'], alt: 'Grains de café dans un sac en toile' },
    { id: 'coffret', nom: 'Coffret gourmand', desc: 'Un panier garni de douceurs, prêt à offrir.', format: '1 coffret', prix: 3400, r: ['cadeaux'], alt: 'Caisse en bois garnie de gourmandises et de fleurs' }
  ];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const parId = Object.fromEntries(PRODUITS.map(p => [p.id, p]));
  const euro = c => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(c / 100);
  const photo = p => `images/${p.prix ? 'produit' : 'rayon'}-${p.id}.jpg`;
  const simple = s => s.toLowerCase().replace(/œ/g, 'oe').replace(/’/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const MAX = 99;

  /* ---------- Sélection enregistrée ---------- */
  const CLE = 'la-provencale:selection';
  let selection = {};
  try {
    const lu = JSON.parse(localStorage.getItem(CLE)) || {};
    for (const [id, q] of Object.entries(lu)) if (Object.hasOwn(parId, id) && Number.isInteger(q) && q > 0) selection[id] = Math.min(q, MAX);
  } catch { selection = {}; }

  const lignes = () => Object.entries(selection).map(([id, q]) => ({ ...parId[id], q }));
  const total = () => lignes().reduce((s, l) => s + l.prix * l.q, 0);
  const annoncer = t => { $('#annonce').textContent = t; };

  function regler(id, q) {
    if (q <= 0) delete selection[id]; else selection[id] = Math.min(q, MAX);
    try { localStorage.setItem(CLE, JSON.stringify(selection)); } catch { /* navigation privée */ }
    majCarte(id); majCompteurs(); majPanneau();
    annoncer(q <= 0 ? `${parId[id].nom} : retiré de votre sélection.` : `${parId[id].nom} : ${selection[id]} dans votre sélection.`);
  }

  const pas = (p, q, texte) => `<div class="step" role="group" aria-label="Quantité : ${p.nom}">
      <button type="button" data-do="moins" data-id="${p.id}" aria-label="Diminuer la quantité : ${p.nom}">−</button>
      <span>${texte}</span>
      <button type="button" data-do="plus" data-id="${p.id}" aria-label="Augmenter la quantité : ${p.nom}"${q >= MAX ? ' disabled' : ''}>+</button>
    </div>`;

  /* Redessine une zone sans perdre le focus clavier. */
  function redessiner(zone, html, repli) {
    const actif = zone.contains(document.activeElement) ? document.activeElement : null;
    const cible = actif && actif.dataset.do ? `[data-do="${actif.dataset.do}"][data-id="${actif.dataset.id}"]` : null;
    zone.innerHTML = html;
    if (actif) ((cible && $(cible, zone)) || repli())?.focus();
  }

  /* ---------- Rayons ---------- */
  $('#rayons-liste').innerHTML = RAYONS.map(r => `<button class="rayon reveal" type="button" data-rayon="${r.id}">
      <span class="rayon__pic"><img loading="lazy" width="760" height="460" src="${photo(r)}" alt="${r.alt}"></span>
      <span class="rayon__name">${r.nom}</span><span class="rayon__desc">${r.desc}</span>
    </button>`).join('');

  /* ---------- Catalogue ---------- */
  const actions = p => {
    const q = selection[p.id];
    return q ? pas(p, q, `${q} dans ma liste`)
      : `<button class="btn btn--line" type="button" data-do="plus" data-id="${p.id}" aria-label="Ajouter à ma sélection : ${p.nom}">Ajouter à ma sélection</button>`;
  };
  const catalogue = $('#catalogue');
  catalogue.innerHTML = PRODUITS.map(p => `<li class="card" data-carte="${p.id}">
      <div class="card__pic"><img loading="lazy" width="520" height="480" src="${photo(p)}" alt="${p.alt}"></div>
      <div class="card__body">
        <h3>${p.nom}</h3><p class="card__desc">${p.desc}</p>
        <p class="card__row"><span>${p.format}</span><strong>${euro(p.prix)}</strong></p>
        <div class="card__act">${actions(p)}</div>
      </div>
    </li>`).join('');

  function majCarte(id) {
    const zone = $(`[data-carte="${id}"] .card__act`);
    redessiner(zone, actions(parId[id]), () => $('button', zone));
  }

  const filtres = $('#filtres');
  filtres.innerHTML = [{ id: 'tous', nom: 'Tout voir' }, ...RAYONS].map(r => `<button class="chip" type="button" data-filtre="${r.id}">${r.nom}</button>`).join('');
  const champ = $('#q');
  let filtre = 'tous';
  const index = Object.fromEntries(PRODUITS.map(p => [p.id, simple([p.nom, p.desc, ...p.r.map(id => RAYONS.find(r => r.id === id).nom)].join(' '))]));

  function filtrer() {
    const mots = simple(champ.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const p of PRODUITS) {
      const ok = (filtre === 'tous' || p.r.includes(filtre)) && mots.every(m => index[p.id].includes(m));
      $(`[data-carte="${p.id}"]`).hidden = !ok;
      if (ok) n++;
    }
    $$('.chip', filtres).forEach(c => c.setAttribute('aria-pressed', c.dataset.filtre === filtre));
    $('#resultat').textContent = n ? `${n} produit${n > 1 ? 's' : ''}` : '';
    $('#vide').hidden = n > 0;
  }
  function choisir(id) {
    filtre = id;
    filtrer();
    const chip = $(`[data-filtre="${id}"]`);
    // défilement horizontal de la barre seulement, sans bouger la page
    filtres.scrollTo({ left: chip.offsetLeft - filtres.offsetLeft - 18, behavior: 'smooth' });
    return chip;
  }
  filtres.addEventListener('click', e => { const c = e.target.closest('[data-filtre]'); if (c) choisir(c.dataset.filtre); });
  champ.addEventListener('input', filtrer);
  $('#reset').addEventListener('click', () => { champ.value = ''; choisir('tous').focus(); });
  $('#rayons-liste').addEventListener('click', e => {
    const b = e.target.closest('[data-rayon]');
    if (!b) return;
    champ.value = '';
    choisir(b.dataset.rayon).focus({ preventScroll: true });
    $('#produits').scrollIntoView();
  });

  /* ---------- Panneau « Ma sélection » ---------- */
  const panneau = $('#selection');
  const fenetre = $('#dispo');

  function majCompteurs() {
    const n = lignes().reduce((s, l) => s + l.q, 0);
    $$('[data-count]').forEach(c => { c.hidden = !n; c.textContent = n; });
  }
  function majPanneau() {
    const ls = lignes();
    $('#sel-vide').hidden = ls.length > 0;
    $('#sel-pied').hidden = !ls.length;
    $('#sel-liste').hidden = !ls.length;
    $('#sel-total').textContent = euro(total());
    redessiner($('#sel-liste'), ls.map(l => `<li class="line">
        <img width="76" height="88" src="${photo(l)}" alt="">
        <h3>${l.nom}<small>${l.format} · ${euro(l.prix)}</small></h3>
        <span class="line__sum">${euro(l.prix * l.q)}</span>
        ${pas(l, l.q, l.q)}
        <button class="line__del" type="button" data-do="retirer" data-id="${l.id}" aria-label="Retirer : ${l.nom}">Retirer</button>
      </li>`).join(''), () => $('[data-close]', panneau));
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-do]');
    if (b) {
      const { id } = b.dataset, q = selection[id] || 0;
      regler(id, { plus: q + 1, moins: q - 1, retirer: 0 }[b.dataset.do]);
    } else if (e.target.closest('[data-open-selection]')) {
      fermerMenu(); panneau.showModal();
    } else if (e.target.closest('[data-close]')) {
      e.target.closest('dialog').close();
    } else if (e.target.matches('dialog')) {
      e.target.close(); // clic sur le fond
    }
  });
  $('#sel-parcourir').addEventListener('click', () => { panneau.close(); $('#produits').scrollIntoView(); });
  $('#sel-vider').addEventListener('click', () => {
    const ids = Object.keys(selection);
    ids.forEach(id => regler(id, 0));
    annoncer('Votre sélection est vide.');
    $('#sel-parcourir').focus();
  });

  /* ---------- Demande de disponibilité ---------- */
  const liste = $('#liste');
  $('#demander').addEventListener('click', () => {
    liste.value = 'Bonjour, je souhaite connaître la disponibilité de :\n'
      + lignes().map(l => `• ${l.q} × ${l.nom} (${l.format})`).join('\n')
      + `\nTotal indicatif : ${euro(total())}`;
    liste.rows = Math.min(lignes().length + 3, 9);
    $('#copie-etat').textContent = '';
    panneau.close();
    fenetre.showModal();
  });
  $('#copier').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(liste.value); ok = true; }
    catch { liste.select(); ok = document.execCommand('copy'); }
    $('#copie-etat').textContent = ok ? 'Liste copiée.' : 'La copie a échoué. Sélectionnez le texte pour le copier.';
  });

  /* ---------- Menu mobile ---------- */
  const burger = $('.burger'), menu = $('#menu');
  const ouvrirMenu = o => { burger.setAttribute('aria-expanded', o); menu.classList.toggle('is-open', o); };
  function fermerMenu() { ouvrirMenu(false); }
  burger.addEventListener('click', () => ouvrirMenu(burger.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) fermerMenu(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { fermerMenu(); burger.focus(); }
  });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.header')) fermerMenu(); });

  /* ---------- Apparition au défilement ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-in'));

  filtrer(); majCompteurs(); majPanneau();
})();
