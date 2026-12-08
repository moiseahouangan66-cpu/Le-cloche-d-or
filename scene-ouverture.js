// Scène d'ouverture 3D : cloche construite en géométrie, sans modèle externe.
const canvas = document.querySelector('#cloche-3d');
const svg = document.querySelector('.intro-cloche');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (canvas && svg && !reducedMotion) {
    try {
        const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js');
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        renderer.outputColorSpace = THREE.SRGBColorSpace;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
        camera.position.set(0, 0.25, 7.4);
        const gold = new THREE.MeshStandardMaterial({ color: 0xc58a2a, metalness: 0.78, roughness: 0.24 });
        const lightGold = new THREE.MeshStandardMaterial({ color: 0xe6c27a, metalness: 0.7, roughness: 0.2 });
        scene.add(new THREE.HemisphereLight(0xf8f5f0, 0x251707, 2.1));
        const keyLight = new THREE.PointLight(0xffd68a, 34, 20);
        keyLight.position.set(-3, 4, 5);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0xc58a2a, 18, 16);
        rimLight.position.set(4, 1, -3);
        scene.add(rimLight);

        const bell = new THREE.Group();
        const dome = new THREE.Group();
        const profile = [new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0.05), new THREE.Vector2(0.25, 0.22), new THREE.Vector2(0.42, 0.55), new THREE.Vector2(0.52, 0.95), new THREE.Vector2(0.52, 1.02), new THREE.Vector2(0, 1.02)];
        const shell = new THREE.Mesh(new THREE.LatheGeometry(profile, 64), gold);
        dome.add(shell);
        const lip = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 12, 64), lightGold);
        lip.rotation.x = Math.PI / 2;
        lip.position.y = 1.0;
        dome.add(lip);
        const handleRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 10, 32), lightGold);
        handleRing.position.y = 1.18;
        dome.add(handleRing);
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.18, 20), gold);
        handle.position.y = 1.08;
        dome.add(handle);
        bell.add(dome);

        const tray = new THREE.Group();
        const trayTop = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.72, 0.12, 64), lightGold);
        trayTop.position.y = -0.12;
        tray.add(trayTop);
        const trayRim = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.045, 12, 64), gold);
        trayRim.rotation.x = Math.PI / 2;
        trayRim.position.y = -0.055;
        tray.add(trayRim);
        bell.add(tray);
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
