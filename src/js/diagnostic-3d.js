import * as THREE from 'three';

export function init3DDiagnosticInspector(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const container = canvas.parentElement;
  let width = container.clientWidth;
  let height = container.clientHeight || 380;

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040812);

  // Camera
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(0, 2, 7.5);
  camera.lookAt(0, 0, 0);

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Ambient & Spotlights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x00f2fe, 4, 25);
  cyanLight.position.set(4, 5, 4);
  scene.add(cyanLight);

  const amberLight = new THREE.PointLight(0xff9f1c, 2.5, 20);
  amberLight.position.set(-4, -3, -2);
  scene.add(amberLight);

  // 3D Plumbing System Mesh Group
  const systemGroup = new THREE.Group();

  const metallicMaterial = new THREE.MeshStandardMaterial({
    color: 0x8a9ba8,
    metalness: 0.92,
    roughness: 0.15
  });

  const copperMaterial = new THREE.MeshStandardMaterial({
    color: 0xc87d40,
    metalness: 0.85,
    roughness: 0.25
  });

  // Main Vertical Pipe Assembly
  const mainPipeGeo = new THREE.CylinderGeometry(0.35, 0.35, 4.5, 32);
  const mainPipe = new THREE.Mesh(mainPipeGeo, metallicMaterial);
  systemGroup.add(mainPipe);

  // Horizontal Cross Pipes
  const horizGeo = new THREE.CylinderGeometry(0.28, 0.28, 3.8, 32);
  const horizPipe1 = new THREE.Mesh(horizGeo, copperMaterial);
  horizPipe1.rotation.z = Math.PI / 2;
  horizPipe1.position.y = 0.9;
  systemGroup.add(horizPipe1);

  const horizPipe2 = new THREE.Mesh(horizGeo, metallicMaterial);
  horizPipe2.rotation.z = Math.PI / 2;
  horizPipe2.position.y = -0.9;
  systemGroup.add(horizPipe2);

  // 3D Chrome Wheel Valve
  const valveWheelGeo = new THREE.TorusGeometry(0.65, 0.09, 16, 32);
  const valveWheel = new THREE.Mesh(valveWheelGeo, copperMaterial);
  valveWheel.rotation.x = Math.PI / 2;
  valveWheel.position.set(0, 0.9, 0.4);
  systemGroup.add(valveWheel);

  // Glowing Component Hotspots
  const nodeMaterial = new THREE.MeshStandardMaterial({
    color: 0x00f2fe,
    emissive: 0x00f2fe,
    emissiveIntensity: 0.9,
    roughness: 0.1
  });

  const nodeGeo = new THREE.SphereGeometry(0.38, 32, 32);
  
  const nodes = [
    { name: 'water-heater', pos: [1.9, 0.9, 0] },
    { name: 'hydro-jetting', pos: [-1.9, 0.9, 0] },
    { name: 'leak-detection', pos: [0, -2.25, 0] },
    { name: 'water-filtration', pos: [1.9, -0.9, 0] }
  ];

  const nodeMeshes = {};
  nodes.forEach(n => {
    const mesh = new THREE.Mesh(nodeGeo, nodeMaterial.clone());
    mesh.position.set(...n.pos);
    mesh.userData = { name: n.name };
    systemGroup.add(mesh);
    nodeMeshes[n.name] = mesh;
  });

  scene.add(systemGroup);

  // Mouse Drag 360 Rotation
  let isDragging = false;
  let prevMousePos = { x: 0, y: 0 };

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    prevMousePos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - prevMousePos.x;
    const deltaY = e.clientY - prevMousePos.y;

    systemGroup.rotation.y += deltaX * 0.008;
    systemGroup.rotation.x += deltaY * 0.008;

    prevMousePos = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('mouseup', () => { isDragging = false; });

  // Touch Support
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  });

  canvas.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - prevMousePos.x;
    const deltaY = e.touches[0].clientY - prevMousePos.y;

    systemGroup.rotation.y += deltaX * 0.008;
    systemGroup.rotation.x += deltaY * 0.008;

    prevMousePos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  });

  window.addEventListener('touchend', () => { isDragging = false; });

  // Range Sliders Interaction
  const sliderPsi = document.getElementById('slider-psi');
  const sliderTemp = document.getElementById('slider-temp');
  const metricPsi = document.getElementById('metric-psi');
  const metricTemp = document.getElementById('metric-temp');
  const metricGpm = document.getElementById('metric-gpm');

  if (sliderPsi) {
    sliderPsi.addEventListener('input', (e) => {
      const psi = e.target.value;
      if (metricPsi) metricPsi.innerHTML = `<i data-lucide="gauge"></i> ${psi} PSI`;
      const gpm = (psi * 0.22).toFixed(1);
      if (metricGpm) metricGpm.innerHTML = `<i data-lucide="waves"></i> ${gpm} GPM`;
      if (window.lucide) window.lucide.createIcons();
    });
  }

  if (sliderTemp) {
    sliderTemp.addEventListener('input', (e) => {
      const temp = e.target.value;
      if (metricTemp) metricTemp.innerHTML = `<i data-lucide="thermometer"></i> ${temp}°F`;
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Highlight active node
  window.highlightDiagnosticNode = function (nodeKey) {
    const mesh = nodeMeshes[nodeKey];
    if (mesh) {
      mesh.scale.set(1.4, 1.4, 1.4);
      setTimeout(() => mesh.scale.set(1, 1, 1), 600);
    }
  };

  // Animation Loop
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    if (!isDragging) {
      systemGroup.rotation.y += 0.006;
    }

    valveWheel.rotation.z = elapsedTime * 0.6;

    renderer.render(scene, camera);
  }

  animate();
}
