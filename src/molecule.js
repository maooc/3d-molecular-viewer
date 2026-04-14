import * as THREE from 'three';

export function createMolecule() {
  const group = new THREE.Group();
  const atoms = [];
  const bonds = [];

  const atomData = [
    { element: 'C', position: [0, 0, 0], radius: 0.8 },
    { element: 'C', position: [2, 0, 0], radius: 0.8 },
    { element: 'C', position: [4, 0, 0], radius: 0.8 },
    { element: 'C', position: [6, 0, 0], radius: 0.8 },
    { element: 'O', position: [1, 1.5, 1], radius: 0.7 },
    { element: 'O', position: [3, -1.5, -1], radius: 0.7 },
    { element: 'N', position: [5, 1.5, 1], radius: 0.75 },
    { element: 'H', position: [-1, 1, 1], radius: 0.4 },
    { element: 'H', position: [-1, -1, -1], radius: 0.4 },
    { element: 'H', position: [7, 1, -1], radius: 0.4 },
    { element: 'H', position: [7, -1, 1], radius: 0.4 },
    { element: 'S', position: [3, 2.5, 0], radius: 0.9 },
    { element: 'P', position: [1, -2.5, 0], radius: 0.85 }
  ];

  const colors = {
    'C': 0x444444,
    'H': 0xffffff,
    'O': 0xff4444,
    'N': 0x4444ff,
    'S': 0xffff44,
    'P': 0xff8800
  };

  atomData.forEach(data => {
    const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      color: colors[data.element],
      roughness: 0.3,
      metalness: 0.6,
      emissive: colors[data.element],
      emissiveIntensity: 0.2
    });

    const atom = new THREE.Mesh(geometry, material);
    atom.position.set(data.position[0], data.position[1], data.position[2]);
    atom.userData = {
      element: data.element,
      radius: data.radius,
      isSelected: false,
      originalColor: colors[data.element]
    };

    atoms.push(atom);
    group.add(atom);

    const glowGeometry = new THREE.SphereGeometry(data.radius * 1.3, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: colors[data.element],
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.raycast = () => {};
    atom.add(glow);
  });

  const bondConnections = [
    [0, 1], [1, 2], [2, 3],
    [0, 4], [1, 5], [2, 6],
    [0, 7], [0, 8], [3, 9], [3, 10],
    [2, 11], [1, 12]
  ];

  bondConnections.forEach(([i, j]) => {
    const start = atoms[i].position;
    const end = atoms[j].position;
    const bond = createBond(start, end);
    bonds.push(bond);
    group.add(bond);
  });

  return { group, atoms, bonds };
}

function createBond(start, end) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const bondRadius = 0.1;

  const geometry = new THREE.CylinderGeometry(bondRadius, bondRadius, length, 16);
  const material = new THREE.MeshStandardMaterial({
    color: 0x888888,
    roughness: 0.5,
    metalness: 0.3
  });

  const bond = new THREE.Mesh(geometry, material);

  const midpoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  bond.position.copy(midpoint);

  bond.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize()
  );

  return bond;
}

export function updateMoleculeRotation(molecule) {
  molecule.rotation.y += 0.005;
  molecule.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
}

export function highlightAtom(atom, enable) {
  if (enable) {
    atom.material.emissive = new THREE.Color(0xffff00);
    atom.material.emissiveIntensity = 0.5;
    atom.scale.setScalar(1.2);
  } else {
    atom.material.emissive = new THREE.Color(atom.userData.originalColor);
    atom.material.emissiveIntensity = 0.2;
    atom.scale.setScalar(1);
  }
}