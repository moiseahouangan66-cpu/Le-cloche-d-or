// Contrôle l'ouverture et la fermeture du menu mobile.
const boutonMenu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation-principale');
const liensMenu = navigation.querySelectorAll('a');

function fermerMenu(rendreLeFocus) {
    navigation.classList.remove('is-open');
    boutonMenu.setAttribute('aria-expanded', 'false');
    boutonMenu.setAttribute('aria-label', 'Ouvrir le menu');
    document.documentElement.classList.remove('menu-open');
    document.body.classList.remove('menu-open');

    if (rendreLeFocus) {
        boutonMenu.focus();
    }
}

boutonMenu.addEventListener('click', () => {
    const menuOuvert = boutonMenu.getAttribute('aria-expanded') === 'true';

    if (menuOuvert) {
        fermerMenu(false);
        return;
    }

    navigation.classList.add('is-open');
    boutonMenu.setAttribute('aria-expanded', 'true');
    boutonMenu.setAttribute('aria-label', 'Fermer le menu');
    document.documentElement.classList.add('menu-open');
    document.body.classList.add('menu-open');
    liensMenu[0].focus();
});

liensMenu.forEach((lien) => {
    lien.addEventListener('click', () => {
        fermerMenu(false);
        window.setTimeout(() => boutonMenu.focus({ preventScroll: true }), 0);
    });
});

document.addEventListener('keydown', (evenement) => {
    if (evenement.key === 'Escape' && boutonMenu.getAttribute('aria-expanded') === 'true') {
        fermerMenu(true);
    }
});

// Referme le panneau si la fenêtre repasse en affichage ordinateur.
window.matchMedia('(min-width: 993px)').addEventListener('change', (evenement) => {
    if (evenement.matches && boutonMenu.getAttribute('aria-expanded') === 'true') {
        fermerMenu(false);
    }
});

// Animations
// Le contenu reste visible si le mouvement est réduit ou si GSAP ne charge pas.
const mouvementReduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const gsapDisponible = window.gsap && window.ScrollTrigger;

if (!mouvementReduit && gsapDisponible) {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // Modifiez cette durée pour accélérer ou ralentir les apparitions.
    const dureeAnimation = 0.9;
    const elementsAccueil = gsap.utils.toArray(
        '#accueil .content > span, #accueil .content > h1, #accueil .content > p'
    );

    gsap.from(elementsAccueil, {
        autoAlpha: 0,
        y: 30,
        duration: dureeAnimation,
        stagger: 0.15,
        ease: 'power2.out'
    });

    gsap.from('.text-apropo', {
        autoAlpha: 0,
        y: 30,
        duration: dureeAnimation,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.text-apropo',
            start: 'top 80%',
            once: true
        }
    });
}
