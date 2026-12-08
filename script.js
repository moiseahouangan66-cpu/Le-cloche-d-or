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

    // Scène 1 - Accueil : quatre photos se relaient avant l'entrée dans la salle.
    const preparerSceneAccueil = () => {
        const accueil = document.querySelector('#accueil');
        const contenuAccueil = accueil?.querySelector('.content');
        if (!accueil || !contenuAccueil) return;

        const etapePhotos = document.createElement('div');
        etapePhotos.className = 'accueil-photo-stage';
        etapePhotos.setAttribute('aria-hidden', 'true');

        const photos = [
            'image/web/scene-accueil-01.webp',
            'image/web/scene-accueil-02.webp',
            'image/web/scene-accueil-03.webp',
            'image/web/scene-accueil-04.webp'
        ]
            .map((source, index) => {
                const photo = document.createElement('img');
                photo.className = 'accueil-photo';
                photo.src = source;
                photo.alt = '';
                photo.decoding = 'async';
                if (index === 0) photo.fetchPriority = 'high';
                etapePhotos.append(photo);
                return photo;
            });

        accueil.insertBefore(etapePhotos, contenuAccueil);
        const fonduNoir = document.createElement('div');
        fonduNoir.className = 'accueil-fondu-noir';
        fonduNoir.setAttribute('aria-hidden', 'true');
        accueil.append(fonduNoir);

        // Chaque photo avance lentement, puis se fond dans la suivante.
        gsap.set(etapePhotos, { scale: 1 });
        gsap.set(contenuAccueil, { autoAlpha: 1 });
        gsap.set(fonduNoir, { autoAlpha: 0 });
        gsap.set(photos, { autoAlpha: 0, scale: 1 });
        gsap.set(photos[0], { autoAlpha: 1 });
        const diaporama = gsap.timeline({ repeat: -1 });
        photos.forEach((photo, index) => {
            const suivante = photos[(index + 1) % photos.length];
            const debut = index * 12;
            diaporama.to(photo, { scale: 1.12, duration: 12, ease: 'none' }, debut);
            diaporama.set(suivante, { scale: 1 }, debut + 11);
            diaporama.to(photo, { autoAlpha: 0, duration: 1, ease: 'none' }, debut + 11);
            diaporama.to(suivante, { autoAlpha: 1, duration: 1, ease: 'none' }, debut + 11);
        });

        const scenesAccueil = gsap.matchMedia();
        const creerEntree = (epingler) => {
            const entree = gsap.timeline({
                scrollTrigger: {
                    trigger: accueil,
                    start: 'top top',
                    end: epingler ? '+=100%' : 'bottom top',
                    pin: epingler,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true
                }
            });
            entree.to(etapePhotos, { scale: 1.34, transformOrigin: '50% 55%', duration: 1, ease: 'none' }, 0);
            entree.to(contenuAccueil, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0.68);
            entree.to(fonduNoir, { autoAlpha: 1, duration: 0.28, ease: 'none' }, 0.72);
            return () => entree.kill();
        };

        scenesAccueil.add('(min-width: 992px)', () => creerEntree(true));
        scenesAccueil.add('(max-width: 991px)', () => creerEntree(false));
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
            preparerSceneAccueil();
            lancerAnimationAccueil();
        };

        // Cette valeur règle la durée totale de l'introduction, en secondes.
        const dureeIntro = 2.5;
        const etatCloche = { montee: 0, opaciteDome: 1, opacitePlateau: 1 };
        const synchroniserCloche = () => {
            window.cloche3D?.reglerDome(etatCloche.montee, etatCloche.opaciteDome);
            window.cloche3D?.reglerPlateau(etatCloche.opacitePlateau);
            gsap.set('.intro-cloche-fallback', {
                y: -etatCloche.montee,
                autoAlpha: Math.min(etatCloche.opaciteDome, etatCloche.opacitePlateau)
            });
        };
        const sequenceIntro = gsap.timeline({ paused: true, onComplete: terminerIntro });
        sequenceIntro.to({}, { duration: 0.6 });
        sequenceIntro.to(etatCloche, {
            montee: 8,
            duration: 0.2,
            ease: 'power1.out',
            onUpdate: synchroniserCloche
        });
        sequenceIntro.to(etatCloche, {
            montee: 120,
            opaciteDome: 0,
            duration: 0.5,
            ease: 'power2.in',
            onUpdate: synchroniserCloche
        });
        sequenceIntro.to(etatCloche, {
            opacitePlateau: 0,
            duration: 0.35,
            ease: 'power1.out',
            onUpdate: synchroniserCloche
        });
        sequenceIntro.to(intro, {
            autoAlpha: 0,
            duration: 0.85,
            ease: 'power1.out'
        });
        sequenceIntro.timeScale(sequenceIntro.duration() / dureeIntro);

        // Le défilement fait progresser l'ouverture ; la page reste verrouillée pendant l'intro.
        intro.addEventListener('wheel', (evenement) => {
            evenement.preventDefault();
            sequenceIntro.progress(gsap.utils.clamp(0, 1, sequenceIntro.progress() + evenement.deltaY / Math.max(window.innerHeight * 1.6, 1)));
        }, { passive: false });
        let toucherY = null;
        intro.addEventListener('touchstart', (evenement) => {
            toucherY = evenement.touches[0].clientY;
        }, { passive: true });
        intro.addEventListener('touchmove', (evenement) => {
            if (toucherY === null) return;
            const prochainY = evenement.touches[0].clientY;
            const mouvement = toucherY - prochainY;
            toucherY = prochainY;
            sequenceIntro.progress(gsap.utils.clamp(0, 1, sequenceIntro.progress() + mouvement / Math.max(window.innerHeight * 1.6, 1)));
            evenement.preventDefault();
        }, { passive: false });
        boutonPasser.addEventListener('click', () => sequenceIntro.progress(1));
    } else {
        preparerSceneAccueil();
        lancerAnimationAccueil();
    }

    // Scène 2 - La cheffe
    const sceneCheffe = document.querySelector('.scene-cheffe');
    const photoCheffe = document.querySelector('.imagee-apropos img');
    const citationCheffe = document.querySelector('.citation-texte');
    const haloCheffe = document.querySelector('.lueur-cheffe');

    if (sceneCheffe && photoCheffe && citationCheffe && haloCheffe) {
        // Le texte reste naturellement lisible si les animations ne sont pas lancées.
        const texteCitation = citationCheffe.textContent.replace(/\s+/g, ' ').trim();
        const morceauxCitation = texteCitation.split(' ');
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
        const dureeMot = 1 / motsCitation.length;
        gsap.set(motsCitation, { opacity: 0.25 });

        const mediaSceneCheffe = gsap.matchMedia();
        gsap.fromTo(photoCheffe, {
            clipPath: 'inset(100% 0 0 0 round 20px)',
            scale: 1.08
        }, {
            clipPath: 'inset(0 0 0 0 round 20px)',
            scale: 1,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: sceneCheffe,
                start: 'top 75%',
                once: true
            }
        });

        mediaSceneCheffe.add('(min-width: 992px)', () => {
            const sceneEpinglee = gsap.timeline({
                scrollTrigger: {
                    trigger: sceneCheffe,
                    start: 'top top',
                    end: '+=100%',
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true
                }
            });
            motsCitation.forEach((mot, index) => {
                sceneEpinglee.to(mot, { opacity: 1, duration: dureeMot, ease: 'none' }, index * dureeMot);
            });
            sceneEpinglee.fromTo(photoCheffe, { scale: 1 }, {
                scale: 1.06,
                duration: 1,
                ease: 'none',
                immediateRender: false
            }, 0);
            sceneEpinglee.fromTo(haloCheffe, { y: -40 }, { y: 40, duration: 1, ease: 'none' }, 0);
            sceneEpinglee.fromTo(photoCheffe, { y: -20 }, { y: 20, duration: 1, ease: 'none' }, 0);

            // La lumière suit la souris uniquement sur un ordinateur à pointeur précis.
            if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
            const haloCurseur = document.createElement('span');
            haloCurseur.className = 'lumiere-suiveuse';
            haloCurseur.setAttribute('aria-hidden', 'true');
            sceneCheffe.append(haloCurseur);
            gsap.set(haloCurseur, { autoAlpha: 0 });
            const allerX = gsap.quickTo(haloCurseur, 'x', { duration: 0.8, ease: 'power3.out' });
            const allerY = gsap.quickTo(haloCurseur, 'y', { duration: 0.8, ease: 'power3.out' });
            const suivreCurseur = (evenement) => {
                if (evenement.pointerType !== 'mouse') return;
                const limites = sceneCheffe.getBoundingClientRect();
                allerX(evenement.clientX - limites.left - 260);
                allerY(evenement.clientY - limites.top - 260);
                gsap.to(haloCurseur, { autoAlpha: 1, duration: 0.25, overwrite: true });
            };
            const quitterScene = () => gsap.to(haloCurseur, { autoAlpha: 0, duration: 0.25, overwrite: true });
            sceneCheffe.addEventListener('pointermove', suivreCurseur);
            sceneCheffe.addEventListener('pointerleave', quitterScene);
            return () => {
                sceneCheffe.removeEventListener('pointermove', suivreCurseur);
                sceneCheffe.removeEventListener('pointerleave', quitterScene);
                haloCurseur.remove();
            };
        });

        mediaSceneCheffe.add('(max-width: 991px)', () => {
            const revelationMobile = gsap.timeline({
                scrollTrigger: {
                    trigger: sceneCheffe,
                    start: 'top 80%',
                    end: 'bottom 55%',
                    scrub: true
                }
            });
            motsCitation.forEach((mot, index) => {
                revelationMobile.to(mot, { opacity: 1, duration: dureeMot, ease: 'none' }, index * dureeMot);
            });
        });
    }
}
