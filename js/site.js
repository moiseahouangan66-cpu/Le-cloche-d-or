// ========== DÉFILÉ DES PHOTOS DE LA SALLE ==========
const vues = [...document.querySelectorAll('.vue')], reperes = document.getElementById('reperes');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
let courant = 0, minuteur;
// Affiche la photo n et son repère
function montrer(n) {
  courant = n;
  vues.forEach((v, i) => v.classList.toggle('on', i === n));
  [...reperes.children].forEach((r, i) => r.setAttribute('aria-current', i === n));
}
function relancer() {
  clearInterval(minuteur);
  if (!calme) minuteur = setInterval(() => montrer((courant + 1) % vues.length), 4500);   // 4500 : durée d'une photo
}
vues.forEach((v, i) => {
  const r = document.createElement('button'); r.type = 'button'; r.setAttribute('aria-label', v.alt);
  r.onclick = () => { montrer(i); relancer(); }; reperes.appendChild(r);
});
montrer(0);

// ========== LA CLOCHE SE SOULÈVE ==========
// Sans GSAP ou avec les animations réduites, le rideau reste absent et la page s'affiche directement
function ouvrir() {
  if (!window.gsap || calme) return relancer();
  gsap.timeline({ onComplete: relancer })
    .set('.rideau', { display: 'grid' })
    .fromTo('.cloche', { scale: .85, opacity: 0 }, { scale: 1, opacity: 1, duration: .5 })
    .to('.cloche', { yPercent: -130, rotation: -12, duration: 1, ease: 'power3.in' }, '+=.25')   // envol de la cloche
    .to('.rideau', { opacity: 0, duration: .8 }, '-=.35')
    .set('.rideau', { display: 'none' })
    .fromTo('.monte', { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .12 }, '-=.5');
}
ouvrir();

// Au défilement, les photos descendent plus lentement que la page
if (!calme) addEventListener('scroll', () => { if (scrollY < innerHeight) document.querySelector('.plats').style.transform = 'translateY(' + scrollY * .35 + 'px)'; }, { passive: true });

// ========== EN-TÊTE ==========
const haut = document.getElementById('haut'), liens = document.getElementById('liens'), bouton = document.getElementById('ouvrir-menu');
addEventListener('scroll', () => haut.classList.toggle('plein', scrollY > 40), { passive: true });
function basculer(ouvert) { liens.classList.toggle('ouvert', ouvert); bouton.setAttribute('aria-expanded', ouvert); haut.classList.toggle('plein', ouvert || scrollY > 40); }
bouton.onclick = () => basculer(!liens.classList.contains('ouvert'));
document.querySelectorAll('.haut a').forEach(a => a.onclick = e => {
  e.preventDefault(); basculer(false);
  document.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
});

// ========== CONTACT ==========
// Écrit le message et ouvre WhatsApp ; la personne choisit le destinataire
document.getElementById('formulaire').onsubmit = e => {
  e.preventDefault();
  const texte = [...new FormData(e.target)].filter(([, v]) => v).map(([, v]) => v).join('\n');
  window.open('https://wa.me/?text=' + encodeURIComponent(texte), '_blank', 'noopener');
};

// ========== OUVERT OU FERMÉ ==========
// Heure du Bénin (UTC+1). Mardi à samedi 10 h à 4 h, dimanche 13 h à minuit
function majEtat() {
  const d = new Date(Date.now() + 3600000), jour = d.getUTCDay(), h = d.getUTCHours();
  const ouvert = (jour >= 2 && h >= 10) || (jour >= 3 && h < 4) || (jour === 0 && (h >= 13 || h < 4));
  const etat = document.getElementById('etat');
  etat.classList.toggle('ouvert', ouvert);
  etat.querySelector('span').textContent = ouvert ? 'Ouvert en ce moment' : 'Fermé en ce moment';
}
majEtat(); setInterval(majEtat, 60000);

// ========== MENU ET COMMANDE ==========
document.getElementById('commander').onclick = () => document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
// Affiche les plats ou les desserts
document.querySelectorAll('[data-tri]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-tri]').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.carte').forEach(c => c.hidden = b.dataset.tri !== 'tout' && c.dataset.type !== b.dataset.tri);
  if (window.ScrollTrigger) ScrollTrigger.refresh();
});
const choix = new Map();   // nom du plat vers [quantité, prix]
const francs = n => n.toLocaleString('fr-FR') + ' F CFA';
// Met à jour la barre de commande et le message WhatsApp
function majPanier() {
  let nombre = 0, total = 0, libre = false; const lignes = [];
  choix.forEach(([q, prix], nom) => { nombre += q; total += q * prix; libre = libre || !prix; lignes.push(q + ' x ' + nom); });
  document.getElementById('panier').hidden = !nombre;
  document.getElementById('resume').textContent = nombre + (nombre > 1 ? ' articles, ' : ' article, ') + francs(total) + (libre ? ' et prix à confirmer' : '');
  document.getElementById('envoyer').href = 'https://wa.me/?text=' + encodeURIComponent("Bonjour, je souhaite commander :\n" + lignes.join('\n') + '\nTotal à partir de ' + francs(total) + (libre ? ', plus les prix à confirmer' : ''));
}
document.querySelectorAll('.ajouter').forEach(b => b.onclick = () => {
  const [q] = choix.get(b.dataset.nom) || [0];
  choix.set(b.dataset.nom, [q + 1, Number(b.dataset.prix)]);
  b.textContent = 'Ajouter (' + (q + 1) + ')';
  majPanier();
});
document.getElementById('vider').onclick = () => { choix.clear(); document.querySelectorAll('.ajouter').forEach(b => b.textContent = 'Ajouter'); majPanier(); };

// Les cartes arrivent au défilement ; .08 : décalage entre deux cartes
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.batch('.arrive, .service', { start: 'top 90%', once: true, onEnter: lot => gsap.from(lot, { y: 40, opacity: 0, duration: .8, stagger: .08 }) });
  ScrollTrigger.batch('.carte', { start: 'top 92%', once: true, onEnter: lot => gsap.from(lot, { y: 40, opacity: 0, duration: .7, stagger: .08 }) });
}
