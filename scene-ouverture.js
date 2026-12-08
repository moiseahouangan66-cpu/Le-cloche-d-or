// Scène d'ouverture 3D : cloche construite en géométrie, sans modèle externe.
const canvas = document.querySelector('#cloche-3d');
const svg = document.querySelector('.intro-cloche');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && svg && !reducedMotion) {
    try {
        const [THREE, { SVGLoader }] = await Promise.all([
            import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js'),
            import('https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/SVGLoader.js')
        ]);
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
        camera.position.set(0, 0.25, 7.4);
        const gold = new THREE.MeshStandardMaterial({ color: 0xc58a2a, metalness: 0.72, roughness: 0.28, side: THREE.DoubleSide });
        scene.add(new THREE.HemisphereLight(0xf8f5f0, 0x251707, 2.1));
        const keyLight = new THREE.PointLight(0xffd68a, 34, 20);
        keyLight.position.set(-3, 4, 5);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0xc58a2a, 18, 16);
        rimLight.position.set(4, 1, -3);
        scene.add(rimLight);

        const bell = new THREE.Group();
        const dome = new THREE.Group();
        const tray = new THREE.Group();
        const parsedSvg = new SVGLoader().parse(new XMLSerializer().serializeToString(svg));
        const scale = 0.008;
        const svgGroups = { 'cloche-dome': dome, 'cloche-plateau': tray };
        parsedSvg.paths.forEach(path => {
            let node = path.userData.node;
            let layer = null;
            while (node && node !== svg) {
                if (svgGroups[node.id]) {
                    layer = svgGroups[node.id];
                    break;
                }
                node = node.parentNode;
            }
            if (!layer) return;
            SVGLoader.createShapes(path).forEach(shape => {
                const geometry = new THREE.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 2 });
                layer.add(new THREE.Mesh(geometry, gold));
            });
            const stroke = path.userData.style?.stroke;
            if (stroke && stroke !== 'none') {
                path.subPaths.forEach(subPath => {
                    // Le groupe inverse déjà l'axe Y pour retrouver les coordonnées du SVG.
                    const points = subPath.getPoints(32).map(point => new THREE.Vector3(point.x, point.y, 7));
                    if (points.length < 2) return;
                    const color = stroke.includes('E6C27A') ? 0xe6c27a : (stroke.includes('8A5E1C') ? 0x8a5e1c : 0xc58a2a);
                    layer.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 })));
                });
            }
        });
        [dome, tray].forEach(layer => {
            layer.scale.set(scale, -scale, scale);
            layer.position.set(-2, 1.6, 0);
            bell.add(layer);
        });
        bell.position.y = -0.25;
        scene.add(bell);

        const resize = () => {
            const width = canvas.clientWidth;
            const height = canvas.clientHeight;
            if (!width || !height) return;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height, false);
        };
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);
        let pointerX = 0;
        let dragging = false;
        canvas.addEventListener('pointerdown', event => {
            dragging = true;
            pointerX = event.clientX;
            canvas.setPointerCapture(event.pointerId);
        });
        canvas.addEventListener('pointermove', event => {
            if (!dragging) return;
            bell.rotation.y += (event.clientX - pointerX) * 0.012;
            pointerX = event.clientX;
        });
        canvas.addEventListener('pointerup', () => { dragging = false; });

        window.cloche3D = {
            lever: progression => { dome.position.y = Math.max(0, (progression - 0.25) * 2.2); },
            ouvrir: progression => { dome.position.y = Math.max(0, progression * 1.7); dome.rotation.x = -Math.max(0, progression) * 0.12; },
            effacerPlateau: () => { tray.visible = false; }
        };
        let frameId = 0;
        const draw = () => {
            renderer.render(scene, camera);
            frameId = requestAnimationFrame(draw);
        };
        const visibility = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !frameId) draw();
            if (!entry.isIntersecting && frameId) {
                cancelAnimationFrame(frameId);
                frameId = 0;
            }
        });
        visibility.observe(document.querySelector('#intro-cloche'));
        svg.hidden = true;
    } catch (error) {
        // Le SVG de secours reste visible si WebGL n'est pas disponible.
        canvas.hidden = true;
    }
}
