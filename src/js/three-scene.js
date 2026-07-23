import * as THREE from 'three';

export function initHero3DScene(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Scene setup
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070d18, 0.035);

  // Camera setup
  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.set(0, 0, 14);

  // Renderer setup
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x0d1f3c, 2.5);
  scene.add(ambientLight);

  const mainLight = new THREE.PointLight(0x00f2fe, 5, 50);
  mainLight.position.set(5, 5, 5);
  scene.add(mainLight);

  const accentLight = new THREE.PointLight(0x4facfe, 4, 40);
  accentLight.position.set(-5, -5, 3);
  scene.add(accentLight);

  // 3D Metallic Pipe Mesh Group
  const pipeGroup = new THREE.Group();

  // Create Torus Knot (Pipe Manifold Junction)
  const pipeMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    metalness: 0.85,
    roughness: 0.2,
    wireframe: true
  });

  const torusKnotGeo = new THREE.TorusKnotGeometry(3, 0.8, 120, 16, 2, 3);
  const torusKnot = new THREE.Mesh(torusKnotGeo, pipeMaterial);
  pipeGroup.add(torusKnot);

  // Inner Glowing Core Pipe
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x00f2fe,
    wireframe: false,
    transparent: true,
    opacity: 0.25
  });
  const coreGeo = new THREE.TorusKnotGeometry(2.9, 0.6, 80, 12, 2, 3);
  const coreMesh = new THREE.Mesh(coreGeo, coreMaterial);
  pipeGroup.add(coreMesh);

  // Floating Water Fluid Particles
  const particleCount = 400;
  const particleGeometry = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleVelocities = [];

  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 20;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 20;

    particleVelocities.push({
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.02,
      z: (Math.random() - 0.5) * 0.02
    });
  }

  particleGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(particlePositions, 3)
  );

  // Create Particle Texture Canvas
  const particleCanvas = document.createElement('canvas');
  particleCanvas.width = 64;
  particleCanvas.height = 64;
  const pCtx = particleCanvas.getContext('2d');
  const gradient = pCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(0, 242, 254, 1)');
  gradient.addColorStop(0.4, 'rgba(79, 172, 254, 0.6)');
  gradient.addColorStop(1, 'rgba(7, 13, 24, 0)');
  pCtx.fillStyle = gradient;
  pCtx.fillRect(0, 0, 64, 64);

  const particleTexture = new THREE.CanvasTexture(particleCanvas);

  const particleMaterial = new THREE.PointsMaterial({
    size: 0.6,
    map: particleTexture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particleSystem);

  scene.add(pipeGroup);

  // Mouse Interaction
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;

  const windowHalfX = window.innerWidth / 2;
  const windowHalfY = window.innerHeight / 2;

  function onDocumentMouseMove(event) {
    mouseX = (event.clientX - windowHalfX) * 0.001;
    mouseY = (event.clientY - windowHalfY) * 0.001;
  }

  window.addEventListener('mousemove', onDocumentMouseMove);

  // Window Resize
  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  window.addEventListener('resize', onWindowResize);

  // Animation Loop
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    // Smooth Mouse Rotation
    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    pipeGroup.rotation.y = elapsedTime * 0.15 + targetX * 2;
    pipeGroup.rotation.x = Math.sin(elapsedTime * 0.1) * 0.2 + targetY * 2;

    mainLight.position.x = Math.sin(elapsedTime * 0.5) * 8;
    mainLight.position.y = Math.cos(elapsedTime * 0.3) * 8;

    // Animate Particles
    const positions = particleSystem.geometry.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] += particleVelocities[i].x;
      positions[i * 3 + 1] += particleVelocities[i].y;
      positions[i * 3 + 2] += particleVelocities[i].z;

      // Wrap around bounds
      if (Math.abs(positions[i * 3]) > 10) positions[i * 3] *= -1;
      if (Math.abs(positions[i * 3 + 1]) > 10) positions[i * 3 + 1] *= -1;
      if (Math.abs(positions[i * 3 + 2]) > 10) positions[i * 3 + 2] *= -1;
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();
}
