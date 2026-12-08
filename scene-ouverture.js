// Scène d'ouverture : volume 3D construit à partir des proportions du logo.
const canvas = document.querySelector('#cloche-3d');
const fallbackLogo = document.querySelector('.intro-cloche-fallback');
const sceneContact = document.querySelector('.contact-cloche-scene');
const fallbackContact = document.querySelector('.contact-cloche-fallback');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && fallbackLogo && !reducedMotion) {
    try {
        const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
        camera.position.set(0, 3.85, 8.3);
        camera.lookAt(0, 1.15, 0);

        const orPoli = new THREE.MeshPhysicalMaterial({
            color: 0xc58a2a,
            metalness: 0.58,
            roughness: 0.23,
            clearcoat: 0.8,
            clearcoatRoughness: 0.16
        });
        const orClair = new THREE.MeshStandardMaterial({
            color: 0xe6c27a,
            metalness: 0.48,
            roughness: 0.24
        });

        scene.add(new THREE.HemisphereLight(0xf8f5f0, 0x251707, 1.8));
        const lumierePrincipale = new THREE.PointLight(0xffd68a, 45, 24);
        lumierePrincipale.position.set(-3.5, 5, 5);
        scene.add(lumierePrincipale);
        const lumiereContour = new THREE.PointLight(0xc58a2a, 26, 20);
        lumiereContour.position.set(4, 2.5, -3);
        scene.add(lumiereContour);

        const cloche = new THREE.Group();
        const dome = new THREE.Group();
        const plateau = new THREE.Group();
        const hauteurDome = 2.05;
        const rayonDome = 1.6;
        let echelleBase = 1;
        let echelleContact = 1;
        let progressionContact = 0;
        let rotationManuelle = 0;
        let rotationCibleY = 0;
        let rotationCibleX = 0;

        // La courbe suit le dôme du logo : M90 315, sommet à (250,108), base à (410,315).
        const profilExterieur = [];
        for (let index = 0; index <= 32; index += 1) {
            const t = 1 - index / 32;
            const inverse = 1 - t;
            const x = 250 + 3 * inverse ** 2 * t * 109 + 3 * inverse * t ** 2 * 155 + t ** 3 * 160;
            const y = 108 + 3 * inverse ** 2 * t * 27 + 3 * inverse * t ** 2 * 111 + t ** 3 * 207;
            profilExterieur.push(new THREE.Vector2((x - 250) * rayonDome / 160, (315 - y) * hauteurDome / 207));
        }
        const epaisseur = 0.045;
        const profilCoque = profilExterieur.concat(
            profilExterieur.slice().reverse().map(point => new THREE.Vector2(
                Math.max(0, point.x - epaisseur),
                Math.max(0, point.y - epaisseur)
            ))
        );
        const coque = new THREE.Mesh(new THREE.LatheGeometry(profilCoque, 96), orPoli);
        dome.add(coque);

        // Deux anneaux marquent le bord inférieur comme sur le logo.
        const bordExterieur = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.035, 12, 96), orClair);
        bordExterieur.rotation.x = Math.PI / 2;
        bordExterieur.position.y = 0.02;
        dome.add(bordExterieur);
        const bordInterieur = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.018, 10, 96), orPoli);
        bordInterieur.rotation.x = Math.PI / 2;
        bordInterieur.position.y = 0.075;
        dome.add(bordInterieur);

        // La poignée reprend l'anneau et la tige du dessin, en pièces réellement volumétriques.
        const tigePoignee = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.18, 24), orPoli);
        tigePoignee.position.y = hauteurDome + 0.08;
        dome.add(tigePoignee);
        const anneauPoignee = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 14, 40), orClair);
        anneauPoignee.rotation.x = Math.PI / 2;
        anneauPoignee.position.y = hauteurDome + 0.2;
        dome.add(anneauPoignee);
        const sommetPoignee = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), orPoli);
        sommetPoignee.position.y = hauteurDome + 0.2;
        dome.add(sommetPoignee);

        const rayonSelonHauteur = hauteur => {
            const point = profilExterieur.find(candidate => candidate.y >= hauteur);
            if (!point) return 0.08;
            const index = profilExterieur.indexOf(point);
            const precedent = profilExterieur[Math.max(index - 1, 0)];
            const portee = point.y - precedent.y;
            const part = portee ? (hauteur - precedent.y) / portee : 0;
            return THREE.MathUtils.lerp(precedent.x, point.x, THREE.MathUtils.clamp(part, 0, 1));
        };
        const creerReflet = (angle, bas, haut, opacite) => {
            const points = [];
            for (let index = 0; index <= 18; index += 1) {
                const y = THREE.MathUtils.lerp(bas, haut, index / 18);
                const rayon = Math.max(0.05, rayonSelonHauteur(y) - 0.018);
                points.push(new THREE.Vector3(Math.sin(angle) * rayon, y, Math.cos(angle) * rayon));
            }
            const courbe = new THREE.CatmullRomCurve3(points);
            const reflet = new THREE.Mesh(
                new THREE.TubeGeometry(courbe, 36, 0.012, 6, false),
                new THREE.MeshBasicMaterial({ color: 0xe6c27a, transparent: true, opacity: opacite })
            );
            dome.add(reflet);
        };
        creerReflet(-0.66, 0.3, 1.72, 0.72);
        creerReflet(-0.38, 0.48, 1.5, 0.48);

        // Le profil circulaire donne au plateau une vraie lèvre et une épaisseur visible.
        const profilPlateau = [
            new THREE.Vector2(0, 0.09),
            new THREE.Vector2(1.58, 0.09),
            new THREE.Vector2(1.82, 0.035),
            new THREE.Vector2(1.94, -0.025),
            new THREE.Vector2(1.94, -0.1),
            new THREE.Vector2(1.78, -0.16),
            new THREE.Vector2(0, -0.16)
        ];
        const assiette = new THREE.Mesh(new THREE.LatheGeometry(profilPlateau, 96), orPoli.clone());
        plateau.add(assiette);
        const filetPlateau = new THREE.Mesh(new THREE.TorusGeometry(1.91, 0.025, 10, 96), orClair);
        filetPlateau.rotation.x = Math.PI / 2;
        filetPlateau.position.y = -0.015;
        plateau.add(filetPlateau);

        cloche.add(plateau, dome);
        scene.add(cloche);

        const redimensionner = () => {
            const largeur = canvas.clientWidth;
            const hauteur = canvas.clientHeight;
            if (!largeur || !hauteur) return;
            camera.aspect = largeur / hauteur;
            camera.updateProjectionMatrix();
            renderer.setSize(largeur, hauteur, false);

            // Garde la largeur apparente à 45 % sur mobile et 460 px au maximum ailleurs.
            const largeurVoulue = Math.min(largeur * 0.45, 460);
            const distanceCamera = camera.position.distanceTo(new THREE.Vector3(0, 1.15, 0));
            const largeurChamp = 2 * distanceCamera * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
            const largeurMonde = (largeurVoulue / largeur) * largeurChamp;
            echelleBase = largeurMonde / 3.88;
            cloche.scale.setScalar(echelleBase * echelleContact);
        };
        const observateurTaille = new ResizeObserver(redimensionner);
        observateurTaille.observe(canvas);
        redimensionner();

        let dernierX = 0;
        let glissementActif = false;
        canvas.addEventListener('pointerdown', evenement => {
            glissementActif = true;
            dernierX = evenement.clientX;
            canvas.setPointerCapture(evenement.pointerId);
        });
        canvas.addEventListener('pointermove', evenement => {
            if (glissementActif) {
                rotationManuelle += (evenement.clientX - dernierX) * 0.012;
                dernierX = evenement.clientX;
                rotationCibleY = rotationManuelle + progressionContact * 0.1;
                return;
            }

            const limites = canvas.getBoundingClientRect();
            const positionX = ((evenement.clientX - limites.left) / limites.width) * 2 - 1;
            const positionY = ((evenement.clientY - limites.top) / limites.height) * 2 - 1;
            rotationCibleY = rotationManuelle + positionX * 0.16 + progressionContact * 0.1;
            rotationCibleX = -positionY * 0.08;
        });
        const terminerGlissement = () => {
            glissementActif = false;
            rotationCibleY = rotationManuelle + progressionContact * 0.1;
        };
        canvas.addEventListener('pointerup', terminerGlissement);
        canvas.addEventListener('pointercancel', terminerGlissement);
        canvas.addEventListener('pointerleave', () => {
            if (glissementActif) return;
            rotationCibleY = rotationManuelle + progressionContact * 0.1;
            rotationCibleX = 0;
        });

        const reglerOpacite = (groupe, opacite) => {
            groupe.traverse(objet => {
                if (!objet.material) return;
                objet.material.transparent = true;
                objet.material.opacity = opacite;
            });
        };
        window.cloche3D = {
            reglerDome: (montee, opacite) => {
                dome.position.y = (montee / 120) * hauteurDome;
                dome.rotation.x = -Math.min(montee / 120, 1) * 0.08;
                reglerOpacite(dome, opacite);
            },
            reglerPlateau: opacite => reglerOpacite(plateau, opacite),
            activerContact: () => {
                if (!sceneContact) return;
                sceneContact.append(canvas);
                canvas.hidden = false;
                if (fallbackContact) fallbackContact.hidden = true;
                dome.position.y = 0;
                dome.rotation.x = 0;
                reglerOpacite(dome, 1);
                reglerOpacite(plateau, 1);
                cloche.position.y = 1.15;
                progressionContact = 0;
                echelleContact = 1.06;
                cloche.scale.setScalar(echelleBase * echelleContact);
            },
            reglerContact: progression => {
                progressionContact = THREE.MathUtils.clamp(progression, 0, 1);
                cloche.position.y = THREE.MathUtils.lerp(1.15, 0.05, progressionContact);
                echelleContact = THREE.MathUtils.lerp(1.06, 0.9, progressionContact);
                cloche.scale.setScalar(echelleBase * echelleContact);
                rotationCibleY = rotationManuelle + progressionContact * 0.1;
            }
        };
        window.dispatchEvent(new Event('cloche3dready'));

        let animationId = 0;
        const dessiner = () => {
            cloche.rotation.y += (rotationCibleY - cloche.rotation.y) * 0.08;
            cloche.rotation.x += (rotationCibleX - cloche.rotation.x) * 0.08;
            renderer.render(scene, camera);
            animationId = requestAnimationFrame(dessiner);
        };
        const ciblesVisibles = new Set();
        const visibilite = new IntersectionObserver((entrees) => {
            entrees.forEach(entree => {
                if (entree.isIntersecting) ciblesVisibles.add(entree.target);
                else ciblesVisibles.delete(entree.target);
            });
            const visible = ciblesVisibles.size > 0;
            if (visible && !animationId) dessiner();
            if (!visible && animationId) {
                cancelAnimationFrame(animationId);
                animationId = 0;
            }
        });
        visibilite.observe(document.querySelector('#intro-cloche'));
        if (sceneContact) visibilite.observe(sceneContact);
        fallbackLogo.hidden = true;
    } catch (error) {
        // Le logo de secours reste visible si WebGL ne fonctionne pas.
        canvas.hidden = true;
    }
}
