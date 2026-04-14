import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMolecule as createMoleculeData, updateMoleculeRotation } from './molecule.js';

let scene, camera, renderer, controls;
let molecule;
let atoms = [];
let bonds = [];
let selectedAtom = null;
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();

function init() {
  const container = document.getElementById('container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a2e);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 10, 30);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(10, 20, 10);
  scene.add(directionalLight);

  const backLight = new THREE.DirectionalLight(0xffffff, 0.5);
  backLight.position.set(-10, -10, -10);
  scene.add(backLight);

  createMolecule();
  setupEventListeners();
  animate();
}

function createMolecule() {
  const moleculeData = createMoleculeData();
  molecule = moleculeData.group;
  atoms = moleculeData.atoms;
  bonds = moleculeData.bonds;
  scene.add(molecule);
}

function setupEventListeners() {
  window.addEventListener('resize', onWindowResize);
  container.addEventListener('click', onMouseClick);
  container.addEventListener('touchstart', onTouchStart, { passive: false });
}

function onWindowResize() {
  const container = document.getElementById('container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function onMouseClick(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  checkAtomSelection();
}

function onTouchStart(event) {
  if (event.touches.length === 1) {
    event.preventDefault();
    const touch = event.touches[0];
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
    checkAtomSelection();
  }
}

function checkAtomSelection() {
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(atoms);

  if (intersects.length > 0) {
    const clickedAtom = intersects[0].object;

    if (selectedAtom && selectedAtom !== clickedAtom) {
      resetAtomColor(selectedAtom);
    }

    if (!clickedAtom.userData.isSelected) {
      clickedAtom.userData.isSelected = true;
      clickedAtom.material.emissive = new THREE.Color(0xffff00);
      clickedAtom.material.emissiveIntensity = 0.5;
      selectedAtom = clickedAtom;
      showAtomInfo(clickedAtom);
    } else {
      clickedAtom.userData.isSelected = false;
      resetAtomColor(clickedAtom);
      selectedAtom = null;
      hideAtomInfo();
    }
  }
}

function resetAtomColor(atom) {
  const element = atom.userData.element;
  const colors = {
    'C': 0x444444,
    'H': 0xffffff,
    'O': 0xff4444,
    'N': 0x4444ff,
    'S': 0xffff44,
    'P': 0xff8800
  };
  atom.material.emissive = new THREE.Color(colors[element] || 0x888888);
  atom.material.emissiveIntensity = 0.2;
}

function showAtomInfo(atom) {
  const info = document.getElementById('molecule-info');
  const element = atom.userData.element;
  const atomicNumber = { H: 1, C: 6, N: 7, O: 8, S: 16, P: 15 }[element] || 0;
  info.innerHTML = `
    <strong>元素:</strong> ${element}<br>
    <strong>原子序数:</strong> ${atomicNumber}<br>
    <strong>位置:</strong> (${atom.position.x.toFixed(1)}, ${atom.position.y.toFixed(1)}, ${atom.position.z.toFixed(1)})
  `;
}

function hideAtomInfo() {
  const info = document.getElementById('molecule-info');
  info.innerHTML = '点击原子查看信息';
}

function animate() {
  requestAnimationFrame(animate);

  if (molecule) {
    updateMoleculeRotation(molecule);
  }

  controls.update();
  renderer.render(scene, camera);
}

init();