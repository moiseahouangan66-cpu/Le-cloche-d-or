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
    const sceneCheffe = document.querySelector('.contener-apropo-histoire');
    const photoCheffe = document.querySelector('.imagee-apropos img');
    const citationCheffe = document.querySelector('.citation-texte');
    const haloCheffe = document.querySelector('.lueur-cheffe');

    if (sceneCheffe && photoCheffe && citationCheffe && haloCheffe) {
        // Le texte reste naturellement lisible si les animations ne sont pas lancées.
        const texteCitation = citationCheffe.textContent.replace(/\s+/g, ' ').trim();
        const morceauxCitation = texteCitation.split(' ');
        const dureeEpinglage = 1; // 1 correspond à 100 % de la hauteur de l'écran.
        citationCheffe.replaceChildren();
        const motsCitation = morceauxCitation.map((mot, index) => {
            const element = document.createElement('span');
            element.className = 'mot-citation';
            element.textContent = mot;
            citationCheffe.append(element);
            if (index < morceauxCitation.length - 1) {
                citationCheffe.append(document.createTextNode(' '));
            }
            return element;
        });
        gsap.set(motsCitation, { opacity: 0.25 });

        const mediaSceneCheffe = gsap.matchMedia();
        mediaSceneCheffe.add({
            grandEcran: '(min-width: 992px)',
            petitEcran: '(max-width: 991px)'
        }, ({ conditions }) => {
            const sceneLarge = conditions.grandEcran;
            const debutScene = sceneLarge ? 'top top+=84' : 'top 80%';
            const finScene = sceneLarge
                ? () => `+=${Math.round(window.innerHeight * dureeEpinglage)}`
                : 'bottom 30%';
            const zoneTexte = document.querySelector('.text-apropo');
            const etapesScene = gsap.timeline({
                scrollTrigger: {
                    trigger: sceneCheffe,
                    start: debutScene,
                    end: finScene,
                    scrub: true,
                    pin: sceneLarge ? sceneCheffe : false,
                    anticipatePin: 1,
                    invalidateOnRefresh: true
                }
            });

            // Révèle d'abord la photo, puis fait progresser chaque mot sur le défilement.
            etapesScene.from(photoCheffe, {
                clipPath: 'inset(0% 0% 100% 0%)',
                duration: 0.18,
                ease: 'power3.out'
            }, 0);
            etapesScene.to(photoCheffe, {
                scale: sceneLarge ? 1.06 : 1,
                duration: 1,
                ease: 'none'
            }, 0);

            motsCitation.forEach((mot, index) => {
                etapesScene.to(mot, {
                    opacity: 1,
                    duration: 1 / motsCitation.length,
                    ease: 'none'
                }, index / motsCitation.length);
            });

            // Les décalages restent inférieurs à 40 px et ne s'activent que sur ordinateur.
            if (sceneLarge) {
                etapesScene.to(photoCheffe, { y: -30, duration: 1, ease: 'none' }, 0);
                etapesScene.to(haloCheffe, { y: 24, duration: 1, ease: 'none' }, 0);
                if (zoneTexte) {
                    etapesScene.to(zoneTexte, { y: 14, duration: 1, ease: 'none' }, 0);
                }
            }

            // La lumière suit uniquement une souris sur un écran large à pointeur précis.
            const curseurOrdinateur = sceneLarge
                && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
            let haloCurseur;
            let suivreCurseur;
            let quitterScene;

            if (curseurOrdinateur) {
                haloCurseur = document.createElement('span');
                haloCurseur.className = 'lumiere-suiveuse';
                haloCurseur.setAttribute('aria-hidden', 'true');
                sceneCheffe.append(haloCurseur);
                gsap.set(haloCurseur, { autoAlpha: 0 });

                const allerX = gsap.quickTo(haloCurseur, 'x', { duration: 0.7, ease: 'power2.out' });
                const allerY = gsap.quickTo(haloCurseur, 'y', { duration: 0.7, ease: 'power2.out' });
                let haloVisible = false;

                suivreCurseur = (evenement) => {
                    if (evenement.pointerType !== 'mouse') return;
                    const limites = sceneCheffe.getBoundingClientRect();
                    allerX(evenement.clientX - limites.left - 180);
                    allerY(evenement.clientY - limites.top - 180);
                    if (!haloVisible) {
                        haloVisible = true;
                        gsap.to(haloCurseur, { autoAlpha: 1, duration: 0.25, overwrite: true });
                    }
                };
                quitterScene = () => {
                    haloVisible = false;
                    gsap.to(haloCurseur, { autoAlpha: 0, duration: 0.25, overwrite: true });
                };
                sceneCheffe.addEventListener('pointermove', suivreCurseur);
                sceneCheffe.addEventListener('pointerleave', quitterScene);
            }

            return () => {
                if (suivreCurseur) sceneCheffe.removeEventListener('pointermove', suivreCurseur);
                if (quitterScene) sceneCheffe.removeEventListener('pointerleave', quitterScene);
                if (haloCurseur) haloCurseur.remove();
            };
        });
    }
}
