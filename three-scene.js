/* ==========================================================================
   DOSA HAAT - THREE.JS INTERACTIVE GEOMETRIC SCENE
   ========================================================================== */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('threejs-canvas-container');
  const canvas = document.getElementById('three-canvas');
  
  if (!container || !canvas) return;

  // 1. SCENE SETUP
  const scene = new THREE.Scene();
  
  // Add subtle fog to blend the geometry into the dark background
  scene.fog = new THREE.FogExp2(0x070504, 0.04);

  // Camera
  const camera = new THREE.PerspectiveCamera(
    45, 
    container.clientWidth / container.clientHeight, 
    0.1, 
    100
  );
  camera.position.z = 18;

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,         // Transparent background to show CSS gradient
    antialias: true      // Smooth vector lines
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);

  // Group to contain all objects (allows camera-independent mouse tilt)
  const mainGroup = new THREE.Group();
  scene.add(mainGroup);

  // 1.5 POST-PROCESSING (BLOOM)
  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(container.clientWidth, container.clientHeight),
    1.5, 0.4, 0.85
  );
  bloomPass.threshold = 0.1;
  bloomPass.strength = 1.6; // Intense gold glow
  bloomPass.radius = 0.8;

  const composer = new EffectComposer(renderer);
  composer.addPass(renderScene);
  composer.addPass(bloomPass);

  // 2. CREATING THE GOLDEN WIREFRAME MANDALA (TorusKnot)
  const goldColor = 0xd4a35b;
  const geometry = new THREE.TorusKnotGeometry(6.5, 2.2, 150, 20);
  const edges = new THREE.EdgesGeometry(geometry);
  const material = new THREE.LineBasicMaterial({ 
      color: goldColor, 
      transparent: true, 
      opacity: 0.15 
  });
  const mandala = new THREE.LineSegments(edges, material);
  
  // Push it to the right side of the screen (will be handled by adjustScale)
  mainGroup.add(mandala);

  // Expose to window for GSAP ScrollTrigger
  window.threeMandala = mandala;
  window.threeMainGroup = mainGroup;

  // 3. CREATE AMBIENT PARTICLE DUST
  const particlesGeometry = new THREE.BufferGeometry();
  const particlesCount = 400;
  const posArray = new Float32Array(particlesCount * 3);

  for(let i = 0; i < particlesCount * 3; i++) {
      // Randomly scatter particles across the scene
      posArray[i] = (Math.random() - 0.5) * 40;
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particlesMaterial = new THREE.PointsMaterial({
      size: 0.04,
      color: goldColor,
      transparent: true,
      opacity: 0.4
  });

  const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
  mainGroup.add(particlesMesh);

  // 4. MOUSE MOVEMENT INTERACTION (PARALLAX TILT)
  let mouseX = 0;
  let mouseY = 0;
  let targetRotationX = 0;
  let targetRotationY = 0;

  const windowHalfX = window.innerWidth / 2;
  const windowHalfY = window.innerHeight / 2;

  document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
    
    // Convert to target rotation values
    targetRotationY = mouseX * 0.001;
    targetRotationX = mouseY * 0.001;
  });

  // Handle Touch Movement for Mobile Parallax
  document.addEventListener('touchmove', (event) => {
    if (event.touches.length === 1) {
      mouseX = (event.touches[0].clientX - windowHalfX);
      mouseY = (event.touches[0].clientY - windowHalfY);
      
      targetRotationY = mouseX * 0.001;
      targetRotationX = mouseY * 0.001;
    }
  }, { passive: true });

  // 5. ANIMATION LOOP
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime();

    // Continuous slow rotation
    mandala.rotation.y += 0.001;
    mandala.rotation.x += 0.0005;
    particlesMesh.rotation.y = -elapsedTime * 0.015;

    // Smoothly interpolate (lerp) toward target mouse-based tilt
    mainGroup.rotation.y += (targetRotationY - mainGroup.rotation.y) * 0.05;
    mainGroup.rotation.x += (targetRotationX - mainGroup.rotation.x) * 0.05;

    // Add subtle ambient floating wave rotation to give life
    mainGroup.rotation.z = Math.sin(elapsedTime * 0.25) * 0.05;

    composer.render();
  }

  animate();

  // 4b. DYNAMIC SCALING FOR RESPONSIVENESS
  function adjustScale() {
    const width = container.clientWidth;
    if (width < 380) {
      mainGroup.scale.set(0.52, 0.52, 0.52);
      mandala.position.x = 0;
      mandala.position.y = 2; // Shift up slightly on small screens to fit behind text beautifully
    } else if (width < 480) {
      mainGroup.scale.set(0.62, 0.62, 0.62);
      mandala.position.x = 0;
      mandala.position.y = 2;
    } else if (width < 768) {
      mainGroup.scale.set(0.78, 0.78, 0.78);
      mandala.position.x = 0;
      mandala.position.y = 1;
    } else {
      mainGroup.scale.set(1.0, 1.0, 1.0);
      mandala.position.x = 4;
      mandala.position.y = 0;
    }
  }

  adjustScale();

  // 6. RESPONSIVE RESIZE
  window.addEventListener('resize', () => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    composer.setSize(width, height);

    adjustScale();
  });
});
