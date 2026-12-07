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
