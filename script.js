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

    // Scène 3 - Les plats : les plats existants deviennent une séquence plein écran.
    const preparerSceneMenu = () => {
        const grille = document.querySelector('.carte-menu');
        if (!grille) return;

        const selecteurPlats = '.hamnuger, .plat-jollof, .poisson-grille, .spagetti, .garba, .dessert';
        const cartesPlats = Array.from(grille.querySelectorAll(selecteurPlats));
        if (!cartesPlats.length) return;

        const scene = document.createElement('div');
        scene.className = 'menu-scene';
        scene.hidden = true;
        scene.setAttribute('role', 'region');
        scene.setAttribute('aria-label', 'Parcours des plats du menu');

        const commandesScene = document.createElement('div');
        commandesScene.className = 'menu-scene-ui';
        const compteur = document.createElement('span');
        compteur.className = 'menu-scene-counter';
        compteur.textContent = `01 / ${String(cartesPlats.length).padStart(2, '0')}`;
        compteur.setAttribute('aria-live', 'polite');
        const progression = document.createElement('div');
        progression.className = 'menu-scene-progress';
        progression.setAttribute('role', 'progressbar');
        progression.setAttribute('aria-label', 'Progression dans les plats');
        progression.setAttribute('aria-valuemin', '0');
        progression.setAttribute('aria-valuemax', '100');
        progression.setAttribute('aria-valuenow', '0');
        const progressionRemplie = document.createElement('div');
        progressionRemplie.className = 'menu-scene-progress-fill';
        progressionRemplie.setAttribute('aria-hidden', 'true');
        progression.append(progressionRemplie);
        commandesScene.append(compteur, progression);
        scene.append(commandesScene);

        const diapositives = cartesPlats.map((carte, index) => {
            const imageSource = carte.querySelector('img');
            const titreSource = carte.querySelector('h5');
            if (!imageSource || !titreSource) return null;

            const diapositive = document.createElement('article');
            diapositive.className = 'menu-scene-slide';
            diapositive.setAttribute('aria-label', `${index + 1} sur ${cartesPlats.length}`);
            diapositive.setAttribute('aria-hidden', 'true');

            const image = imageSource.cloneNode(false);
            image.loading = 'lazy';
            image.decoding = 'async';
            image.alt = '';

            const copie = document.createElement('div');
            copie.className = 'menu-scene-copy';
            const numero = document.createElement('span');
            numero.className = 'menu-scene-count';
            numero.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cartesPlats.length).padStart(2, '0')}`;
            const titre = document.createElement('h3');
            titre.textContent = titreSource.textContent.trim();
            const prixExistant = carte.querySelector('.prix')?.textContent.trim();
            const prixPseudo = getComputedStyle(carte, '::after').content.replace(/^['"]|['"]$/g, '').trim();
            const prix = document.createElement('p');
            prix.className = 'menu-scene-price';
            prix.textContent = prixExistant || prixPseudo;

            copie.append(numero, titre);
            if (prix.textContent) copie.append(prix);
            diapositive.append(image, copie);
            scene.append(diapositive);
            return { diapositive, image, copie };
        }).filter(Boolean);

        if (!diapositives.length) return;
        grille.insertAdjacentElement('beforebegin', scene);

        const actualiserIndicateurs = (progressionTotale) => {
            const progressionBornee = gsap.utils.clamp(0, 1, progressionTotale);
            const indexActif = Math.min(diapositives.length - 1, Math.floor(progressionBornee * diapositives.length));
            compteur.textContent = `${String(indexActif + 1).padStart(2, '0')} / ${String(diapositives.length).padStart(2, '0')}`;
            progressionRemplie.style.transform = `scaleX(${progressionBornee})`;
            progression.setAttribute('aria-valuenow', String(Math.round(progressionBornee * 100)));
        };

        const actualiserDiapositiveAccessible = (progressionTotale) => {
            const indexActif = Math.min(
                diapositives.length - 1,
                Math.floor(gsap.utils.clamp(0, 1, progressionTotale) * diapositives.length)
            );
            diapositives.forEach((element, index) => {
                element.diapositive.setAttribute('aria-hidden', index === indexActif ? 'false' : 'true');
            });
        };

        const zoomInitial = Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue('--scene3-photo-scale')
        ) || 1.08;
        const mediaSceneMenu = gsap.matchMedia();
        mediaSceneMenu.add('(min-width: 992px)', () => {
            gsap.set(diapositives.map((element) => element.diapositive), {
                autoAlpha: 0,
                scale: zoomInitial
            });
            gsap.set(diapositives[0].diapositive, { autoAlpha: 1 });
            gsap.set(diapositives[0].copie, { autoAlpha: 1, y: 0 });

            const sequence = gsap.timeline({
                scrollTrigger: {
                    trigger: scene,
                    start: 'top top',
                    end: `+=${diapositives.length * 100}%`,
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onUpdate: (declencheur) => {
                        actualiserIndicateurs(declencheur.progress);
                        actualiserDiapositiveAccessible(declencheur.progress);
                    }
                }
            });

            diapositives.forEach(({ diapositive, copie }, index) => {
                if (index > 0) {
                    sequence.fromTo(diapositive, {
                        autoAlpha: 0,
                        scale: zoomInitial
                    }, {
                        autoAlpha: 1,
                        scale: 1,
                        duration: 0.3,
                        ease: 'none'
                    }, index);
                    sequence.fromTo(copie, { autoAlpha: 0, y: 24 }, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.25,
                        ease: 'none'
                    }, index + 0.12);
                    sequence.to(diapositives[index - 1].diapositive, {
                        autoAlpha: 0,
                        scale: 0.98,
                        duration: 0.2,
                        ease: 'none'
                    }, index + 0.8);
                } else {
                    sequence.to(diapositive, { scale: 1, duration: 0.8, ease: 'none' }, 0);
                    sequence.fromTo(copie, { autoAlpha: 0, y: 24 }, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.25,
                        ease: 'none'
                    }, 0.12);
                }
            });

            sequence.to(progressionRemplie, {
                scaleX: 1,
                duration: diapositives.length,
                ease: 'none'
            }, 0);
            sequence.to({}, { duration: diapositives.length }, 0);

            diapositives[0].diapositive.setAttribute('aria-hidden', 'false');
            actualiserIndicateurs(0);
            actualiserDiapositiveAccessible(0);
            return () => sequence.kill();
        });

        mediaSceneMenu.add('(max-width: 991px)', () => {
            diapositives.forEach(({ diapositive, image, copie }, index) => {
                diapositive.setAttribute('aria-hidden', 'false');
                gsap.fromTo(image, { scale: zoomInitial }, {
                    scale: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: diapositive,
                        start: 'top 85%',
                        end: 'center 45%',
                        scrub: 0.5
                    }
                });
                gsap.from(copie, {
                    autoAlpha: 0,
                    y: 24,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: diapositive,
                        start: 'top 75%',
                        once: true
                    }
                });
                ScrollTrigger.create({
                    trigger: diapositive,
                    start: 'top center',
                    end: 'bottom center',
                    onEnter: () => actualiserIndicateurs((index + 0.5) / diapositives.length),
                    onEnterBack: () => actualiserIndicateurs((index + 0.5) / diapositives.length),
                    onLeave: () => actualiserIndicateurs((index + 1) / diapositives.length),
                    onLeaveBack: () => actualiserIndicateurs(index / diapositives.length)
                });
            });
            actualiserIndicateurs(0);
        });

        // La version enrichie n'est montrée qu'une fois ses animations initialisées.
        cartesPlats.forEach((carte) => { carte.hidden = true; });
        scene.hidden = false;
        scene.querySelectorAll('img').forEach((image) => {
            image.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
        });
        window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    };

    // Scène 3 bis - Les boissons : chaque jus prend l'écran après les plats.
    const preparerSceneBoissons = () => {
        const grille = document.querySelector('.carte-menu');
        if (!grille) return;

        const cartesBoissons = Array.from(grille.querySelectorAll(
            '.jus-bissap, .jus-ananas, .jus-citron-menthe'
        ));
        if (!cartesBoissons.length) return;

        const scene = document.createElement('div');
        scene.className = 'menu-scene menu-scene-boissons';
        scene.hidden = true;
        scene.setAttribute('role', 'region');
        scene.setAttribute('aria-label', 'Parcours des boissons');

        const commandes = document.createElement('div');
        commandes.className = 'menu-scene-ui';
        const compteur = document.createElement('span');
        compteur.className = 'menu-scene-counter';
        compteur.setAttribute('aria-live', 'polite');
        const progression = document.createElement('div');
        progression.className = 'menu-scene-progress';
        progression.setAttribute('role', 'progressbar');
        progression.setAttribute('aria-label', 'Progression dans les boissons');
        progression.setAttribute('aria-valuemin', '0');
        progression.setAttribute('aria-valuemax', '100');
        progression.setAttribute('aria-valuenow', '0');
        const progressionRemplie = document.createElement('div');
        progressionRemplie.className = 'menu-scene-progress-fill';
        progressionRemplie.setAttribute('aria-hidden', 'true');
        progression.append(progressionRemplie);
        commandes.append(compteur, progression);

        const navigation = document.createElement('div');
        navigation.className = 'menu-scene-nav';
        navigation.setAttribute('role', 'group');
        navigation.setAttribute('aria-label', 'Choisir une boisson');

        const diapositives = cartesBoissons.map((carte, index) => {
            const imageSource = carte.querySelector('img');
            const titreSource = carte.querySelector('h5');
            const prixSource = carte.querySelector('.prix');
            if (!imageSource || !titreSource) return null;

            const titre = titreSource.textContent.trim();
            const diapositive = document.createElement('article');
            diapositive.className = 'menu-scene-slide menu-scene-boisson';
            diapositive.id = `scene-boisson-${index + 1}`;
            diapositive.setAttribute('aria-label', `${titre}, ${index + 1} sur ${cartesBoissons.length}`);
            diapositive.setAttribute('aria-hidden', 'true');

            const image = imageSource.cloneNode(false);
            image.loading = 'lazy';
            image.decoding = 'async';
            image.alt = '';

            const copie = document.createElement('div');
            copie.className = 'menu-scene-copy';
            const numero = document.createElement('span');
            numero.className = 'menu-scene-count';
            numero.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cartesBoissons.length).padStart(2, '0')}`;
            const titreScene = document.createElement('h3');
            titreScene.textContent = titre;
            const prix = document.createElement('p');
            prix.className = 'menu-scene-price';
            prix.textContent = prixSource?.textContent.trim() || '';
            copie.append(numero, titreScene);
            if (prix.textContent) copie.append(prix);
            diapositive.append(image, copie);

            const bouton = document.createElement('button');
            bouton.className = 'menu-scene-nav-btn';
            bouton.type = 'button';
            bouton.textContent = String(index + 1).padStart(2, '0');
            bouton.setAttribute('aria-label', `Afficher ${titre}`);
            bouton.setAttribute('aria-controls', diapositive.id);
            bouton.setAttribute('aria-pressed', 'false');
            navigation.append(bouton);
            scene.append(diapositive);
            return { diapositive, image, copie, bouton };
        }).filter(Boolean);

        if (!diapositives.length) return;
        compteur.textContent = `01 / ${String(diapositives.length).padStart(2, '0')}`;
        scene.prepend(commandes, navigation);
        const scenePlats = grille.previousElementSibling;
        if (scenePlats?.classList.contains('menu-scene')) {
            scenePlats.insertAdjacentElement('afterend', scene);
        } else {
            grille.insertAdjacentElement('beforebegin', scene);
        }

        const actualiserIndicateurs = (progressionTotale) => {
            const progressionBornee = gsap.utils.clamp(0, 1, progressionTotale);
            const indexActif = Math.min(
                diapositives.length - 1,
                Math.floor(progressionBornee * diapositives.length)
            );
            compteur.textContent = `${String(indexActif + 1).padStart(2, '0')} / ${String(diapositives.length).padStart(2, '0')}`;
            progressionRemplie.style.transform = `scaleX(${progressionBornee})`;
            progression.setAttribute('aria-valuenow', String(Math.round(progressionBornee * 100)));
            diapositives.forEach(({ diapositive, bouton }, index) => {
                bouton.setAttribute('aria-pressed', index === indexActif ? 'true' : 'false');
                if (declencheurEpingle) {
                    diapositive.setAttribute('aria-hidden', index === indexActif ? 'false' : 'true');
                }
            });
        };

        let declencheurEpingle = null;
        const mediaSceneBoissons = gsap.matchMedia();
        mediaSceneBoissons.add('(min-width: 992px)', () => {
            const zoomInitial = Number.parseFloat(
                getComputedStyle(document.documentElement).getPropertyValue('--scene3-photo-scale')
            ) || 1.08;
            gsap.set(diapositives.map(({ diapositive }) => diapositive), {
                autoAlpha: 0,
                scale: zoomInitial
            });
            gsap.set(diapositives[0].diapositive, { autoAlpha: 1 });
            gsap.set(diapositives[0].copie, { autoAlpha: 1, y: 0 });

            const sequence = gsap.timeline({
                scrollTrigger: {
                    trigger: scene,
                    start: 'top top',
                    end: `+=${diapositives.length * 100}%`,
                    pin: true,
                    scrub: 0.6,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                    onUpdate: (declencheur) => actualiserIndicateurs(declencheur.progress)
                }
            });
            declencheurEpingle = sequence.scrollTrigger;

            diapositives.forEach(({ diapositive, copie }, index) => {
                if (index === 0) {
                    sequence.to(diapositive, { scale: 1, duration: 0.8, ease: 'none' }, 0);
                    sequence.fromTo(copie, { autoAlpha: 0, y: 24 }, {
                        autoAlpha: 1,
                        y: 0,
                        duration: 0.25,
                        ease: 'none'
                    }, 0.12);
                    return;
                }

                sequence.fromTo(diapositive, {
                    autoAlpha: 0,
                    scale: zoomInitial
                }, {
                    autoAlpha: 1,
                    scale: 1,
                    duration: 0.3,
                    ease: 'none'
                }, index);
                sequence.fromTo(copie, { autoAlpha: 0, y: 24 }, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.25,
                    ease: 'none'
                }, index + 0.12);
                sequence.to(diapositives[index - 1].diapositive, {
                    autoAlpha: 0,
                    duration: 0.2,
                    ease: 'none'
                }, index + 0.8);
            });
            sequence.to(progressionRemplie, {
                scaleX: 1,
                duration: diapositives.length,
                ease: 'none'
            }, 0);
            sequence.to({}, { duration: diapositives.length }, 0);

            diapositives[0].diapositive.setAttribute('aria-hidden', 'false');
            actualiserIndicateurs(0);
            return () => {
                declencheurEpingle = null;
                sequence.kill();
            };
        });

        mediaSceneBoissons.add('(max-width: 991px)', () => {
            diapositives.forEach(({ diapositive, image, copie }, index) => {
                diapositive.setAttribute('aria-hidden', 'false');
                gsap.fromTo(image, { scale: 1.08 }, {
                    scale: 1,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: diapositive,
                        start: 'top 85%',
                        end: 'center 45%',
                        scrub: 0.5
                    }
                });
                gsap.from(copie, {
                    autoAlpha: 0,
                    y: 24,
                    duration: 0.8,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: diapositive,
                        start: 'top 75%',
                        once: true
                    }
                });
                ScrollTrigger.create({
                    trigger: diapositive,
                    start: 'top center',
                    end: 'bottom center',
                    onEnter: () => actualiserIndicateurs((index + 0.5) / diapositives.length),
                    onEnterBack: () => actualiserIndicateurs((index + 0.5) / diapositives.length),
                    onLeave: () => actualiserIndicateurs((index + 1) / diapositives.length),
                    onLeaveBack: () => actualiserIndicateurs(index / diapositives.length)
                });
            });
            actualiserIndicateurs(0);
        });

        diapositives.forEach(({ diapositive, bouton }, index) => {
            bouton.addEventListener('click', () => {
                if (declencheurEpingle) {
                    const progressionCible = (index + 0.5) / diapositives.length;
                    window.scrollTo({
                        top: declencheurEpingle.start + (declencheurEpingle.end - declencheurEpingle.start) * progressionCible,
                        behavior: 'smooth'
                    });
                } else {
                    diapositive.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            });
        });

        cartesBoissons.forEach((carte) => { carte.hidden = true; });
        scene.hidden = false;
        scene.querySelectorAll('img').forEach((image) => {
            image.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
        });
        window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    };

    // Scène 4 - L'expérience : une liste éditoriale, puis les avis un par un.
    const preparerSceneExperience = () => {
        const listeServices = document.querySelector('.conte-des-services');
        const services = listeServices ? Array.from(listeServices.children) : [];
        const listeAvis = document.querySelector('.les-avis');
        const avis = listeAvis ? Array.from(listeAvis.children) : [];

        if (listeServices && services.length) {
            listeServices.classList.add('services-editorial');
            const animerListe = (distance, inertie) => {
                services.forEach((service) => {
                    gsap.fromTo(service, {
                        autoAlpha: 0.48,
                        y: distance
                    }, {
                        autoAlpha: 1,
                        y: 0,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: service,
                            start: 'top 78%',
                            end: 'center 52%',
                            scrub: inertie
                        }
                    });
                    gsap.to(service, {
                        autoAlpha: 0.48,
                        y: -distance * 0.8,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: service,
                            start: 'center 48%',
                            end: 'bottom 24%',
                            scrub: inertie
                        }
                    });

                    ScrollTrigger.create({
                        trigger: service,
                        start: 'center 55%',
                        end: 'center 45%',
                        onEnter: () => service.classList.add('service-focus'),
                        onEnterBack: () => service.classList.add('service-focus'),
                        onLeave: () => service.classList.remove('service-focus'),
                        onLeaveBack: () => service.classList.remove('service-focus')
                    });
                });
            };

            const mediaServices = gsap.matchMedia();
            mediaServices.add('(min-width: 992px)', () => animerListe(20, 0.45));
            mediaServices.add('(max-width: 991px)', () => animerListe(12, 0.6));
        }

        if (listeAvis && avis.length) {
            listeAvis.classList.add('avis-editorial');
            avis.forEach((avisElement) => {
                gsap.fromTo(avisElement, {
                    autoAlpha: 0,
                    y: 32
                }, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: avisElement,
                        start: 'top 82%',
                        once: true
                    }
                });
            });
        }

        ScrollTrigger.refresh();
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

    preparerSceneMenu();
    preparerSceneBoissons();
    preparerSceneExperience();

    // Scène 5 - La table vous attend : la même cloche 3D revient et se pose.
    const preparerSceneContact = () => {
        const zoneCloche = document.querySelector('.contact-cloche-scene');
        const formulaireContact = document.querySelector('.contat-formul');
        const canvasCloche = document.querySelector('#cloche-3d');
        const logoSecours = zoneCloche?.querySelector('.contact-cloche-fallback');
        if (!zoneCloche) return;

        let clocheActive = false;
        const activerClocheContact = () => {
            if (!canvasCloche || !window.cloche3D?.activerContact || clocheActive) return;
            const limites = zoneCloche.getBoundingClientRect();
            if (limites.top > window.innerHeight || limites.bottom < 0) return;
            zoneCloche.append(canvasCloche);
            canvasCloche.hidden = false;
            if (logoSecours) logoSecours.hidden = true;
            window.cloche3D.activerContact();
            clocheActive = true;
        };

        // Le module 3D peut finir de charger après le premier affichage de la page.
        window.addEventListener('cloche3dready', activerClocheContact);

        const progresPose = { valeur: 0 };
        const mediaSceneContact = gsap.matchMedia();
        const creerArrivee = (inertie) => {
            ScrollTrigger.create({
                trigger: zoneCloche,
                start: 'top 78%',
                onEnter: activerClocheContact,
                onEnterBack: activerClocheContact
            });

            const arrivee = gsap.timeline({
                scrollTrigger: {
                    trigger: zoneCloche,
                    start: 'top 82%',
                    end: 'bottom 42%',
                    scrub: inertie,
                    invalidateOnRefresh: true
                }
            });
            arrivee.fromTo(progresPose, { valeur: 0 }, {
                valeur: 1,
                duration: 1,
                ease: 'none',
                onUpdate: () => {
                    if (clocheActive) window.cloche3D?.reglerContact(progresPose.valeur);
                }
            }, 0);

            if (formulaireContact) {
                gsap.from(formulaireContact, {
                    autoAlpha: 0,
                    y: 28,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: formulaireContact,
                        start: 'top 82%',
                        once: true
                    }
                });
            }
            return () => arrivee.kill();
        };

        mediaSceneContact.add('(min-width: 992px)', () => creerArrivee(0.65));
        mediaSceneContact.add('(max-width: 991px)', () => creerArrivee(0.8));
    };
    preparerSceneContact();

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
        let toucher = null;
        intro.addEventListener('touchstart', (evenement) => {
            toucher = {
                x: evenement.touches[0].clientX,
                y: evenement.touches[0].clientY
            };
        }, { passive: true });
        intro.addEventListener('touchmove', (evenement) => {
            if (toucher === null) return;
            const toucherActuel = evenement.touches[0];
            const mouvementX = toucherActuel.clientX - toucher.x;
            const mouvementY = toucher.y - toucherActuel.clientY;
            toucher = { x: toucherActuel.clientX, y: toucherActuel.clientY };
            // Un geste horizontal tourne la cloche; le geste vertical ouvre l'intro.
            if (Math.abs(mouvementX) > Math.abs(mouvementY)) return;
            sequenceIntro.progress(gsap.utils.clamp(0, 1, sequenceIntro.progress() + mouvementY / Math.max(window.innerHeight * 1.6, 1)));
            evenement.preventDefault();
        }, { passive: false });
        intro.addEventListener('touchend', () => { toucher = null; }, { passive: true });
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
        const elementsHistoire = [
            sceneCheffe.querySelector('.devise > span'),
            sceneCheffe.querySelector('.devise h2'),
            ...sceneCheffe.querySelectorAll('.text-apropo > p'),
            ...sceneCheffe.querySelectorAll('.contenance-ess > div'),
            sceneCheffe.querySelector('.Reserve')
        ].filter(Boolean);
        const entreeCheffe = gsap.timeline({
            scrollTrigger: {
                trigger: sceneCheffe,
                start: 'top 75%',
                once: true
            }
        });
        entreeCheffe.fromTo(photoCheffe, {
            clipPath: 'inset(100% 0 0 0 round 20px)',
            scale: 1.08
        }, {
            clipPath: 'inset(0 0 0 0 round 20px)',
            scale: 1,
            duration: 1.2,
            ease: 'power3.out'
        }, 0);
        entreeCheffe.from(elementsHistoire, {
            autoAlpha: 0,
            y: 24,
            duration: 0.7,
            stagger: 0.08,
            ease: 'power3.out'
        }, 0.2);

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
