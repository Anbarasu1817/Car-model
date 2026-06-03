document.addEventListener("DOMContentLoaded", () => {
    initParallax();
    initThreeJS();
    initNavigation();
});

const CAR_DATA = {
    rolls: {
        brand: 'Rolls Royce',
        model: 'Phantom',
        subtitle: 'The Pinnacle of Luxury',
        price: '₹4,10,00,000',
        stats: { build: '500+', colors: '44k' },
        features: ['Starlight Headliner', 'Hand-crafted Veneer', 'Bespoke Audio', 'Arctic White Leather'],
        texture: ROLLS_ROYCE_PANO
    },
    bmw: {
        brand: 'BMW',
        model: 'The i7',
        subtitle: 'Forwardism Unleashed',
        price: '₹2,13,00,000',
        stats: { build: '280+', colors: '12k' },
        features: ['Theater Screen', 'Sky Lounge Roof', 'Interaction Bar', 'Merino Leather'],
        texture: BMW_PANO
    },
    benz: {
        brand: 'Mercedes-Benz',
        model: 'EQS Sedan',
        subtitle: 'The S-Class of Electric',
        price: '₹1,62,00,000',
        stats: { build: '310+', colors: '15k' },
        features: ['Hyperscreen', 'HEPA Filtration', 'Burmester 3D', 'Nappa Leather'],
        texture: BENZ_PANO
    }
};

let currentScene, currentControls, currentTextureLoader;

// 3D Parallax Effect for Hero Section
function initParallax() {
    const hero = document.querySelector('.hero-parallax');
    const content = document.querySelector('.hero-content');

    hero.addEventListener('mousemove', (e) => {
        const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 25;

        content.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });

    hero.addEventListener('mouseenter', () => {
        content.style.transition = 'none';
        content.style.transform = `rotateY(0deg) rotateX(0deg)`;
    });

    hero.addEventListener('mouseleave', () => {
        content.style.transition = 'all 0.5s ease';
        content.style.transform = `rotateY(0deg) rotateX(0deg)`;
    });
}

// 360 Viewer Logic using Three.js (Interior Panorama)
function initThreeJS() {
    const container = document.getElementById('canvas-360');
    if (!container) return;

    const scene = new THREE.Scene();

    // Setup Camera for inside the sphere
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 0.1);

    // Setup Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Setup OrbitControls
    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableZoom = true;
    controls.minDistance = 0.1;
    controls.maxDistance = 100;
    controls.enablePan = false;
    // Invert controls for interior look
    controls.rotateSpeed = -0.5;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Load Equirectangular Panorama
    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
        ROLLS_ROYCE_PANO, // The global variable from texture_data.js
        function (texture) {
            const geometry = new THREE.SphereGeometry(500, 60, 40);
            // Invert the geometry on the x-axis so that all of the faces point inward
            geometry.scale(-1, 1, 1);

            const material = new THREE.MeshBasicMaterial({ map: texture });
            const sphere = new THREE.Mesh(geometry, material);
            scene.add(sphere);

            // Hide loader
            const loaderEl = document.getElementById('loader');
            if (loaderEl) {
                loaderEl.style.opacity = '0';
                setTimeout(() => loaderEl.style.display = 'none', 500);
            }
        },
        undefined,
        function (err) {
            console.error('An error happened loading the panorama.', err);
        }
    );

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }
    animate();

    currentScene = scene;
    currentControls = controls;
    currentTextureLoader = textureLoader;

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

function initNavigation() {
    // Inject Base64 Thumbnails into Model Cards to bypass CORS/Network issues
    const rr = document.getElementById('rr-thumb');
    const bmw = document.getElementById('bmw-thumb');
    const benz = document.getElementById('benz-thumb');

    if (rr) rr.style.backgroundImage = `url(${RR_THUMB})`;
    if (bmw) bmw.style.backgroundImage = `url(${BMW_THUMB})`;
    if (benz) benz.style.backgroundImage = `url(${BENZ_THUMB})`;
}

window.showSection = function (section) {
    const modelsSection = document.getElementById('models-section');
    const navLinks = document.querySelectorAll('.nav-menu a');

    if (section === 'models') {
        modelsSection.classList.add('active');
        navLinks.forEach(link => {
            if (link.innerText.toLowerCase() === 'models') link.classList.add('active');
            else link.classList.remove('active');
        });
    } else {
        modelsSection.classList.remove('active');
        navLinks.forEach(link => {
            if (link.innerText.toLowerCase() === 'showroom') link.classList.add('active');
            else link.classList.remove('active');
        });
    }
};

window.selectModel = function (carKey) {
    const data = CAR_DATA[carKey];
    if (!data) return;

    // Show Loader
    const loaderEl = document.getElementById('loader');
    loaderEl.style.display = 'flex';
    loaderEl.style.opacity = '1';

    // Update Texture
    currentTextureLoader.load(data.texture, (texture) => {
        const sphere = currentScene.children.find(c => c.geometry instanceof THREE.SphereGeometry);
        if (sphere) {
            sphere.material.map = texture;
            sphere.material.needsUpdate = true;
        }

        // Hide Loader
        loaderEl.style.opacity = '0';
        setTimeout(() => loaderEl.style.display = 'none', 500);
    });

    // Update Dashboard Data
    document.querySelector('.config-header h3').innerText = `${data.brand} ${data.model}`;
    document.querySelector('.config-header p').innerText = data.subtitle;
    document.querySelector('.price').innerText = data.price;

    // Update Stats
    const statValues = document.querySelectorAll('.stat-value');
    statValues[0].innerHTML = `${data.stats.build}<span>+</span>`;
    statValues[1].innerHTML = `${data.stats.colors}<span>k</span>`;

    // Update Features List
    const featureList = document.querySelector('.config-group ul');
    if (featureList) {
        featureList.innerHTML = data.features.map(f => `
            <li style="display: flex; align-items: center; gap: 10px;">
                <ion-icon name="checkmark-circle" style="color:var(--accent-red);"></ion-icon> ${f}
            </li>
        `).join('');
    }

    // Close Model Selection
    showSection('showroom');
};
