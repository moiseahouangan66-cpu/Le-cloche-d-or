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

    // Lance le texte d'accueil après l'introduction, ou immédiatement sans intro.
    const lancerAnimationAccueil = () => {
        gsap.from(elementsAccueil, {
            autoAlpha: 0,
            y: 30,
            duration: 0.9,
            stagger: 0.15,
            ease: 'power2.out'
        });
    };

    const intro = document.querySelector('#intro-cloche');
    const boutonPasser = document.querySelector('#intro-passer');
    let introDejaVue = false;

    try {
        introDejaVue = sessionStorage.getItem('intro-cloche-vue') === 'oui';
    } catch (erreur) {
        // Si le stockage est indisponible, l'intro reste tout de même utilisable.
    }

    if (intro && boutonPasser && !introDejaVue) {
        intro.hidden = false;
        document.documentElement.classList.add('intro-open');
        document.body.classList.add('intro-open');

        try {
            sessionStorage.setItem('intro-cloche-vue', 'oui');
        } catch (erreur) {
            // L'intro se terminera normalement même si la session ne peut pas être mémorisée.
        }

        let introTerminee = false;
        const terminerIntro = () => {
            if (introTerminee) return;
            introTerminee = true;
            intro.hidden = true;
            document.documentElement.classList.remove('intro-open');
            document.body.classList.remove('intro-open');
            lancerAnimationAccueil();
        };

        // Cette valeur règle la durée totale de l'introduction, en secondes.
        const dureeIntro = 2.5;
        const sequenceIntro = gsap.timeline({ onComplete: terminerIntro });
        sequenceIntro.to({}, { duration: 0.6 });
        sequenceIntro.to('#cloche-dome', {
            y: -8,
            duration: 0.2,
            ease: 'power1.out'
        });
        sequenceIntro.to('#cloche-dome', {
            y: -120,
            autoAlpha: 0,
            duration: 0.5,
            ease: 'power2.in'
        });
        sequenceIntro.to('#cloche-plateau', {
            autoAlpha: 0,
            duration: 0.35,
            ease: 'power1.out'
        });
        sequenceIntro.to(intro, {
            autoAlpha: 0,
            duration: 0.85,
            ease: 'power1.out'
        });
        sequenceIntro.timeScale(sequenceIntro.duration() / dureeIntro);

        boutonPasser.addEventListener('click', () => sequenceIntro.progress(1));
    } else {
        lancerAnimationAccueil();
    }

    // Scène 2 - La cheffe
    const photoCheffe = document.querySelector('.imagee-apropos img');
    const lumiereCheffe = document.querySelector('.lueur-cheffe');
    const elementsTexteCheffe = gsap.utils.toArray(
        '#apropos .devise > .or, #apropos .devise > h2, #apropos .text-apropo > p, #apropos .contenance-ess > div, #apropos .Reserve'
    );

    if (photoCheffe && lumiereCheffe) {
        const revelationCheffe = gsap.timeline({
            scrollTrigger: {
                trigger: '#apropos',
                start: 'top 75%',
                once: true
            }
        });

        revelationCheffe.from(photoCheffe, {
            clipPath: 'inset(0% 0% 100% 0%)',
            scale: 1.08,
            duration: 1.2,
            ease: 'power3.out'
        }, 0);
        revelationCheffe.from(lumiereCheffe, {
            autoAlpha: 0,
            duration: 1.2,
            ease: 'power3.out'
        }, 0);
    }

    if (elementsTexteCheffe.length) {
        gsap.from(elementsTexteCheffe, {
            autoAlpha: 0,
            y: 24,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '#apropos',
                start: 'top 75%',
                once: true
            }
        });
    }

    // La parallaxe est réservée aux écrans larges et reste limitée à 40 px.
    if (photoCheffe) {
        const mediaParallaxe = gsap.matchMedia();
        mediaParallaxe.add('(min-width: 992px)', () => {
            gsap.to(photoCheffe, {
                y: -40,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#apropos',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            });
        });
    }
}
