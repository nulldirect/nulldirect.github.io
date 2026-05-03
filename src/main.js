import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { sections } from './sections.js';
import './style.css';

// Scene
const scene = new THREE.Scene();

// Camera
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.z = 5;

// Renderer
const canvas = document.querySelector('#bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

// Light
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(5, 5, 5);
scene.add(light);

// Loader
const loader = new GLTFLoader();

// Store models
const models = [];

// Load all models
sections.forEach((section, index) => {
  loader.load(section.model, (gltf) => {
    const model = gltf.scene;
    model.position.set(
      section.position.x,
      section.position.y,
      section.position.z
    );

    model.visible = index === 0;
    scene.add(model);
    models[index] = model;
  });
});

// Scroll handling
const panels = document.querySelectorAll('.panel');

function updateSection() {
  let current = 0;

  panels.forEach((panel, index) => {
    const rect = panel.getBoundingClientRect();
    if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
      current = index;
    }
  });

  panels.forEach((p, i) => {
    p.classList.toggle('active', i === current);
  });

  // Toggle models
  models.forEach((model, i) => {
    if (model) model.visible = i === current;
  });

  // Move camera
  const target = sections[current].camera;
  camera.position.lerp(
    new THREE.Vector3(target.x, target.y, target.z),
    0.1
  );
}
let currentSection = 0;

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const index = Number(entry.target.dataset.index);
        setSection(index);
      }
    });
  },
  {
    threshold: 0.6 // wait until most of the panel is visible
  }
);

panels.forEach((panel) => observer.observe(panel));

function setSection(index) {
  currentSection = index;

  // UI
  panels.forEach((p, i) => {
    p.classList.toggle('active', i === index);
  });

  // Models
  models.forEach((model, i) => {
    if (model) model.visible = i === index;
  });
}

// Resize handling
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animate
function animate() {
  requestAnimationFrame(animate);

  models.forEach((model) => {
    if (model && model.visible) {
      model.rotation.y += 0.005;
    }
  });

  renderer.render(scene, camera);
}
scene.background = new THREE.Color(0xffffff);
animate();
