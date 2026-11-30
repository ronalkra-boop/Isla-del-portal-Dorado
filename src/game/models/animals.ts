import * as THREE from 'three';
import { applyNintendoRimLight } from '../nintendoVisuals';

export type AnimalSpecies =
  | 'dolphin'
  | 'crab'
  | 'lamb'
  | 'dove'
  | 'bat'
  | 'axolotl'
  | 'owl'
  | 'camel'
  | 'eagle'
  | 'fox'
  | 'turtle'
  | 'whale'
  | 'elephant'
  | 'lion'
  | 'giraffe'
  | 'deer';

export interface AnimalRig {
  species: AnimalSpecies;
  group: THREE.Group;
  leftWing?: THREE.Object3D;
  rightWing?: THREE.Object3D;
  tailPivot?: THREE.Object3D;
  headPivot?: THREE.Object3D;
  trunkPivot?: THREE.Object3D;
  leftClaw?: THREE.Object3D;
  rightClaw?: THREE.Object3D;
  legs?: THREE.Object3D[];
}

function makeEyeMat(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0x121010,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
}

const CATCHLIGHT_MAT = new THREE.MeshBasicMaterial({ color: 0xffffff });

function addGlossyEyes(
  parent: THREE.Object3D,
  eyeMat: THREE.Material,
  offsetX: number,
  y: number,
  z: number,
  radius: number,
  irisColorHex?: number,
): void {
  const irisMat =
    irisColorHex !== undefined
      ? new THREE.MeshStandardMaterial({
          color: irisColorHex,
          emissive: irisColorHex,
          emissiveIntensity: 0.25,
          roughness: 0.2,
        })
      : null;

  for (const s of [-1, 1]) {
    if (irisMat) {
      const ring = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.28, 10, 8),
        irisMat,
      );
      ring.position.set(s * offsetX, y, z - radius * 0.12);
      parent.add(ring);
    }
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 10, 10),
      eyeMat,
    );
    eye.position.set(s * offsetX, y, z);
    parent.add(eye);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.34, 6, 6),
      CATCHLIGHT_MAT,
    );
    glint.position.set(
      s * (offsetX + radius * 0.22),
      y + radius * 0.32,
      z + radius * 0.72,
    );
    parent.add(glint);
  }
}

function buildFeatheredWing(
  span: number,
  chord: number,
  primaryMat: THREE.Material,
  tipMat: THREE.Material,
  side: -1 | 1,
): THREE.Group {
  const pivot = new THREE.Group();

  const innerShape = new THREE.Shape();
  innerShape.moveTo(0, chord * 0.45);
  innerShape.quadraticCurveTo(span * 0.35, chord * 0.55, span * 0.62, chord * 0.22);
  innerShape.lineTo(span * 0.58, -chord * 0.45);
  innerShape.quadraticCurveTo(span * 0.28, -chord * 0.5, 0, -chord * 0.38);
  innerShape.closePath();

  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  innerGeo.rotateX(Math.PI / 2);
  if (side === -1) innerGeo.scale(-1, 1, 1);
  const inner = new THREE.Mesh(innerGeo, primaryMat);
  inner.castShadow = true;
  pivot.add(inner);

  const outerShape = new THREE.Shape();
  outerShape.moveTo(0, chord * 0.25);
  outerShape.quadraticCurveTo(span * 0.24, chord * 0.22, span * 0.44, 0.0);
  outerShape.lineTo(span * 0.36, -chord * 0.36);
  outerShape.lineTo(0, -chord * 0.42);
  outerShape.closePath();

  const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 1,
  });
  outerGeo.rotateX(Math.PI / 2);
  if (side === -1) outerGeo.scale(-1, 1, 1);
  const outer = new THREE.Mesh(outerGeo, tipMat);
  outer.position.set(side * span * 0.54, -0.005, -0.01);
  outer.rotation.y = side * -0.12;
  outer.castShadow = true;
  pivot.add(outer);

  return pivot;
}

// ============================================================================
// 1. DOLPHIN (Sleek curved torso, white belly, rostrum, dorsal, flippers, fluke)
// ============================================================================
export function createDolphinMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const backMat = applyNintendoRimLight(
    new THREE.MeshPhysicalMaterial({
      color: 0x3b96d4,
      roughness: 0.24,
      metalness: 0.06,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
    }),
    { colorHex: 0xa6ecff, power: 2.4, strength: 0.34 },
  );
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xe6f4fb,
    roughness: 0.32,
  });
  const eyeMat = makeEyeMat();

  // Streamlined Lathe body aligned along +Z (nose at +Z, tail at -Z)
  const pts = [
    new THREE.Vector2(0.01, -0.92),
    new THREE.Vector2(0.11, -0.68),
    new THREE.Vector2(0.24, -0.25),
    new THREE.Vector2(0.32, 0.18),
    new THREE.Vector2(0.27, 0.56),
    new THREE.Vector2(0.16, 0.76),
    new THREE.Vector2(0.02, 0.85),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 16);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, backMat);
  body.castShadow = true;
  group.add(body);

  // Cream-white underbelly
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10), bellyMat);
  belly.scale.set(0.92, 0.58, 2.25);
  belly.position.set(0, -0.12, 0.1);
  group.add(belly);

  // Melon forehead & slender rostrum beak
  const melon = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), backMat);
  melon.scale.set(0.95, 0.92, 1.12);
  melon.position.set(0, 0.04, 0.62);
  group.add(melon);

  const rostrum = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.068, 0.26, 6, 10),
    backMat,
  );
  rostrum.rotation.x = Math.PI / 2;
  rostrum.position.set(0, -0.04, 0.94);
  group.add(rostrum);

  const lowerJaw = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.22, 6, 8),
    bellyMat,
  );
  lowerJaw.rotation.x = Math.PI / 2;
  lowerJaw.position.set(0, -0.085, 0.9);
  group.add(lowerJaw);

  addGlossyEyes(group, eyeMat, 0.175, 0.05, 0.68, 0.036);

  // Curved Dorsal Fin
  const dorsalShape = new THREE.Shape();
  dorsalShape.moveTo(0, 0);
  dorsalShape.quadraticCurveTo(0.08, 0.36, -0.24, 0.44);
  dorsalShape.quadraticCurveTo(-0.18, 0.18, -0.34, 0);
  dorsalShape.closePath();
  const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 1,
  });
  dorsalGeo.rotateY(Math.PI / 2);
  dorsalGeo.translate(-0.025, 0, 0);
  const dorsal = new THREE.Mesh(dorsalGeo, backMat);
  dorsal.position.set(0, 0.26, 0.12);
  group.add(dorsal);

  // Swept Pectoral Flippers
  const flipShape = new THREE.Shape();
  flipShape.moveTo(0, 0);
  flipShape.quadraticCurveTo(0.24, -0.04, 0.44, -0.26);
  flipShape.quadraticCurveTo(0.18, -0.22, 0, -0.14);
  flipShape.closePath();
  for (const s of [-1, 1]) {
    const fGeo = new THREE.ExtrudeGeometry(flipShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
    });
    fGeo.rotateX(Math.PI / 2);
    if (s === -1) fGeo.scale(-1, 1, 1);
    const flipper = new THREE.Mesh(fGeo, backMat);
    flipper.position.set(s * 0.24, -0.1, 0.3);
    flipper.rotation.z = s * -0.32;
    group.add(flipper);
  }

  // Articulated Horizontal Fluke Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.84);
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0.06);
  flukeShape.quadraticCurveTo(0.26, 0.02, 0.48, -0.24);
  flukeShape.quadraticCurveTo(0.22, -0.18, 0, -0.1);
  flukeShape.quadraticCurveTo(-0.22, -0.18, -0.48, -0.24);
  flukeShape.quadraticCurveTo(-0.26, 0.02, 0, 0.06);
  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  flukeGeo.rotateX(Math.PI / 2);
  const fluke = new THREE.Mesh(flukeGeo, backMat);
  tailPivot.add(fluke);
  group.add(tailPivot);

  return { species: 'dolphin', group, tailPivot };
}

// ============================================================================
// 2. CRAB (Sculpted carapace, eye stalks, 2 big snapping claws, 6 jointed legs)
// ============================================================================
export function createCrabMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const shellMat = applyNintendoRimLight(
    new THREE.MeshPhysicalMaterial({
      color: 0xe63b29,
      roughness: 0.34,
      clearcoat: 0.48,
      clearcoatRoughness: 0.25,
    }),
    { colorHex: 0xffb380, power: 2.5, strength: 0.32 },
  );
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xff9f5a,
    roughness: 0.55,
  });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
  });
  const eyeMat = makeEyeMat();

  // Domed hexagonal carapace
  const carapace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.14, 8),
    shellMat,
  );
  carapace.scale.set(1.28, 1.0, 0.95);
  carapace.position.y = 0.2;
  carapace.castShadow = true;
  group.add(carapace);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), shellMat);
  dome.scale.set(1.25, 0.45, 0.92);
  dome.position.y = 0.25;
  group.add(dome);

  const underside = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.2, 0.06, 8),
    bellyMat,
  );
  underside.scale.set(1.18, 1.0, 0.9);
  underside.position.y = 0.12;
  group.add(underside);

  // Raised Eye Stalks with expressive cartoon eyes
  for (const s of [-1, 1]) {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.028, 0.15, 6),
      shellMat,
    );
    stalk.position.set(s * 0.11, 0.33, 0.22);
    stalk.rotation.z = s * -0.18;
    group.add(stalk);

    const eyeball = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 8),
      eyeWhiteMat,
    );
    eyeball.position.set(s * 0.125, 0.41, 0.23);
    group.add(eyeball);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 8, 8),
      eyeMat,
    );
    pupil.position.set(s * 0.128, 0.415, 0.27);
    group.add(pupil);
  }

  // Two Big Front Pincer Claws
  function buildClaw(side: -1 | 1): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.25, 0.19, 0.18);

    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.16, 5, 8),
      shellMat,
    );
    arm.rotation.z = side * -0.9;
    arm.rotation.x = 0.45;
    arm.position.set(side * 0.09, 0.04, 0.09);
    pivot.add(arm);

    const upperPincer = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 10, 8),
      shellMat,
    );
    upperPincer.scale.set(1.25, 0.72, 0.8);
    upperPincer.position.set(side * 0.16, 0.11, 0.22);
    upperPincer.castShadow = true;
    pivot.add(upperPincer);

    const lowerThumb = new THREE.Mesh(
      new THREE.ConeGeometry(0.045, 0.12, 7),
      bellyMat,
    );
    lowerThumb.rotation.z = side * 1.1;
    lowerThumb.position.set(side * 0.13, 0.05, 0.25);
    pivot.add(lowerThumb);

    return pivot;
  }

  const leftClaw = buildClaw(-1);
  const rightClaw = buildClaw(1);
  group.add(leftClaw, rightClaw);

  // 6 Jointed Side Scuttling Legs (3 per side)
  const legs: THREE.Object3D[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const legPivot = new THREE.Group();
      legPivot.position.set(side * 0.3, 0.16, 0.08 - i * 0.12);

      const upper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022, 0.16, 4, 6),
        shellMat,
      );
      upper.rotation.z = side * -1.1;
      upper.position.set(side * 0.09, 0.03, 0);
      legPivot.add(upper);

      const lower = new THREE.Mesh(
        new THREE.ConeGeometry(0.024, 0.22, 6),
        bellyMat,
      );
      lower.rotation.z = side * 0.28;
      lower.rotation.x = Math.PI;
      lower.position.set(side * 0.19, -0.05, 0);
      legPivot.add(lower);

      group.add(legPivot);
      legs.push(legPivot);
    }
  }

  return { species: 'crab', group, leftClaw, rightClaw, legs };
}

// ============================================================================
// 3. LAMB / SHEEP (Multi-puff cloud fleece, floppy ears, snout, eyes, 4 legs)
// ============================================================================
export function createLambMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const woolMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xfbf7ef, roughness: 0.92 }),
    { colorHex: 0xfff5d6, power: 2.3, strength: 0.32 },
  );
  const faceMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x45352c, roughness: 0.72 }),
    { colorHex: 0xffd7b0, power: 2.8, strength: 0.2 },
  );
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xe39e96,
    roughness: 0.75,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x241c17,
    roughness: 0.6,
  });
  const eyeMat = makeEyeMat();

  // Multi-puff fluffy fleece torso (unmistakably woolly!)
  const puffOffsets: Array<[number, number, number, number]> = [
    [0, 0.52, 0, 0.34],
    [0, 0.56, 0.22, 0.29],
    [0, 0.52, -0.24, 0.3],
    [-0.18, 0.5, 0.05, 0.26],
    [0.18, 0.5, 0.05, 0.26],
    [0, 0.66, -0.04, 0.26],
    [-0.14, 0.54, -0.18, 0.23],
    [0.14, 0.54, -0.18, 0.23],
  ];
  for (const [px, py, pz, pr] of puffOffsets) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 12, 10), woolMat);
    puff.position.set(px, py, pz);
    puff.castShadow = true;
    group.add(puff);
  }

  // Articulated Head Pivot with cute snout, pink nose, wool cap & floppy ears
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.64, 0.44);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), faceMat);
  cranium.scale.set(0.92, 0.96, 1.15);
  cranium.castShadow = true;
  headPivot.add(cranium);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), faceMat);
  snout.scale.set(0.95, 0.8, 1.2);
  snout.position.set(0, -0.04, 0.16);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), innerEarMat);
  nose.scale.set(1.2, 0.85, 0.8);
  nose.position.set(0, -0.02, 0.28);
  headPivot.add(nose);

  // Fluffy head wool puff
  const crownWool = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), woolMat);
  crownWool.scale.set(1.05, 0.82, 1.0);
  crownWool.position.set(0, 0.16, -0.02);
  headPivot.add(crownWool);

  addGlossyEyes(headPivot, eyeMat, 0.115, 0.04, 0.14, 0.036);

  // Floppy sheep ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.15, 6, 8),
      faceMat,
    );
    ear.position.set(s * 0.2, 0.03, -0.02);
    ear.rotation.z = s * 0.95;
    ear.rotation.x = 0.22;
    headPivot.add(ear);

    const earInner = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.1, 4, 6),
      innerEarMat,
    );
    earInner.position.set(s * 0.2, 0.015, 0.01);
    earInner.rotation.z = s * 0.95;
    earInner.rotation.x = 0.22;
    headPivot.add(earInner);
  }
  group.add(headPivot);

  // Wagging cotton puff tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.54, -0.48);
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), woolMat);
  tail.scale.set(0.9, 1.15, 1.15);
  tail.position.set(0, -0.03, -0.04);
  tailPivot.add(tail);
  group.add(tailPivot);

  // 4 Articulated Legs with Hooves
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.15, 0.24],
    [0.15, 0.24],
    [-0.15, -0.24],
    [0.15, -0.24],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.36, lz);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.042, 0.28, 8),
      faceMat,
    );
    leg.position.y = -0.14;
    leg.castShadow = true;
    legPivot.add(leg);

    const hoof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.052, 0.08, 8),
      hoofMat,
    );
    hoof.position.y = -0.32;
    legPivot.add(hoof);

    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'lamb', group, headPivot, tailPivot, legs };
}

// ============================================================================
// 4. WHITE DOVE (Sculpted breast, neck/head, fanned tail, layered wings + optional olive branch)
// ============================================================================
export function createDoveMesh(
  scale = 1.0,
  withOliveBranch = false,
): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const featherMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xfdfcf8, roughness: 0.45 }),
    { colorHex: 0xfff5c7, power: 2.2, strength: 0.38 },
  );
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xe6eff7,
    roughness: 0.42,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xf5a623,
    roughness: 0.35,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    featherMat,
  );
  torso.scale.set(0.88, 0.92, 1.48);
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), featherMat);
  head.position.set(0, 0.11, 0.24);
  group.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.12, 8), beakMat);
  beak.rotation.x = Math.PI * 0.52;
  beak.position.set(0, 0.1, 0.38);
  group.add(beak);

  addGlossyEyes(group, eyeMat, 0.072, 0.13, 0.3, 0.022);

  if (withOliveBranch) {
    const twigMat = new THREE.MeshStandardMaterial({ color: 0x5c3c1e, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x45b849,
      emissive: 0x164a1a,
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.28, 6), twigMat);
    twig.rotation.z = Math.PI / 2;
    twig.position.set(0.04, 0.07, 0.42);
    group.add(twig);

    for (const lx of [-0.04, 0.04, 0.12]) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.04, 7, 6), leafMat);
      leaf.scale.set(1.4, 0.35, 0.8);
      leaf.position.set(lx, 0.08, 0.45);
      group.add(leaf);
    }
  }

  // Fanned tail feathers
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.02, -0.2);
  for (let i = -1; i <= 1; i++) {
    const tf = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.28, 6),
      i === 0 ? featherMat : tipMat,
    );
    tf.scale.set(1.0, 1.0, 0.3);
    tf.rotation.x = -Math.PI * 0.46;
    tf.rotation.y = i * 0.26;
    tf.position.set(i * 0.05, 0, -0.14);
    tailPivot.add(tf);
  }
  group.add(tailPivot);

  const leftWing = buildFeatheredWing(0.56, 0.26, featherMat, tipMat, -1);
  leftWing.position.set(-0.1, 0.04, 0.04);
  const rightWing = buildFeatheredWing(0.56, 0.26, featherMat, tipMat, 1);
  rightWing.position.set(0.1, 0.04, 0.04);
  group.add(leftWing, rightWing);

  return { species: 'dove', group, leftWing, rightWing, tailPivot };
}

// ============================================================================
// 5. CAVE BAT (Expressive head, big pointed inner-pink ears, scalloped webbed wings)
// ============================================================================
export function createBatMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const furMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x4a396b, roughness: 0.72 }),
    { colorHex: 0xa685ff, power: 2.3, strength: 0.36 },
  );
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x32254d,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const earPinkMat = new THREE.MeshStandardMaterial({
    color: 0xff9ec4,
    roughness: 0.55,
  });
  const eyeMat = makeEyeMat();

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), furMat);
  body.scale.set(0.9, 0.88, 1.25);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), furMat);
  head.position.set(0, 0.07, 0.2);
  group.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.07, 6), earPinkMat);
  nose.rotation.x = Math.PI * 0.5;
  nose.position.set(0, 0.05, 0.35);
  group.add(nose);

  addGlossyEyes(group, eyeMat, 0.075, 0.1, 0.3, 0.028, 0xffd24c);

  // Large pointed bat ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 6), furMat);
    ear.position.set(s * 0.095, 0.24, 0.18);
    ear.rotation.z = s * -0.25;
    group.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.15, 6), earPinkMat);
    inner.position.set(s * 0.095, 0.23, 0.205);
    inner.rotation.z = s * -0.25;
    group.add(inner);
  }

  // Scalloped Webbed Bat Wings
  function buildBatWing(side: -1 | 1): THREE.Group {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.05, 0.04);

    const shape = new THREE.Shape();
    shape.moveTo(0, 0.14);
    shape.lineTo(0.32, 0.22);
    shape.lineTo(0.66, 0.06);
    shape.quadraticCurveTo(0.52, -0.06, 0.44, -0.18);
    shape.quadraticCurveTo(0.32, -0.08, 0.22, -0.2);
    shape.quadraticCurveTo(0.12, -0.08, 0, -0.14);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.018,
      bevelEnabled: false,
    });
    geo.rotateX(Math.PI / 2);
    if (side === -1) geo.scale(-1, 1, 1);
    const mesh = new THREE.Mesh(geo, wingMat);
    pivot.add(mesh);
    return pivot;
  }

  const leftWing = buildBatWing(-1);
  const rightWing = buildBatWing(1);
  group.add(leftWing, rightWing);

  return { species: 'bat', group, leftWing, rightWing };
}

// ============================================================================
// 6. BIOLUMINESCENT CAVE AXOLOTL (Feathery coral gills, smiling face, ribbon tail)
// ============================================================================
export function createCaveAxolotlMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const bodyMat = applyNintendoRimLight(
    new THREE.MeshPhysicalMaterial({
      color: 0x52fff0,
      emissive: 0x168ea6,
      emissiveIntensity: 0.58,
      roughness: 0.22,
      clearcoat: 0.85,
    }),
    { colorHex: 0xc2ffff, power: 2.2, strength: 0.4 },
  );
  const gillMat = new THREE.MeshStandardMaterial({
    color: 0xff6fa8,
    emissive: 0xb82e68,
    emissiveIntensity: 0.55,
    roughness: 0.35,
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: 0x99fff8,
    emissive: 0x26c7d9,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.15, 0.46, 8, 12),
    bodyMat,
  );
  torso.rotation.x = Math.PI / 2;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), bodyMat);
  head.scale.set(1.15, 0.78, 1.05);
  head.position.set(0, 0.02, 0.34);
  group.add(head);

  addGlossyEyes(group, eyeMat, 0.11, 0.06, 0.46, 0.028);

  // External feathery gills (3 fronds on each side of head — iconic axolotl silhouette!)
  for (const s of [-1, 1]) {
    for (let g = 0; g < 3; g++) {
      const gill = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.02, 0.15, 4, 6),
        gillMat,
      );
      gill.position.set(s * 0.22, 0.06 + (g - 1) * 0.055, 0.24 - g * 0.02);
      gill.rotation.z = s * (-1.15 + (g - 1) * 0.28);
      gill.rotation.y = s * -0.25;
      group.add(gill);
    }
  }

  // 4 little swimming limbs
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.16, 0.14],
    [0.16, 0.14],
    [-0.15, -0.18],
    [0.15, -0.18],
  ] as Array<[number, number]>) {
    const limb = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.032, 0.12, 4, 6),
      bodyMat,
    );
    limb.rotation.z = lx < 0 ? 1.1 : -1.1;
    limb.position.set(lx, -0.08, lz);
    group.add(limb);
    legs.push(limb);
  }

  // Flowing undulating dorsal-finned tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.32);
  const tailCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.62, 8),
    bodyMat,
  );
  tailCore.rotation.x = -Math.PI / 2;
  tailCore.position.z = -0.3;
  tailPivot.add(tailCore);

  const ribbonFin = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.24), finMat);
  ribbonFin.rotation.y = Math.PI / 2;
  ribbonFin.position.set(0, 0.04, -0.32);
  tailPivot.add(ribbonFin);
  group.add(tailPivot);

  return { species: 'axolotl', group, tailPivot, legs };
}

// ============================================================================
// 7. CAVE OWL (Plump body, facial disc, golden-ringed eyes, ear tufts, hooked beak)
// ============================================================================
export function createOwlMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const creamMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.62 }),
    { colorHex: 0xffe4b3, power: 2.3, strength: 0.32 },
  );
  const wingBrownMat = new THREE.MeshStandardMaterial({
    color: 0xa6896b,
    roughness: 0.68,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xf2a922,
    roughness: 0.35,
  });
  const eyeMat = makeEyeMat();

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), creamMat);
  body.scale.set(0.95, 0.9, 1.32);
  group.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), creamMat);
  head.position.set(0, 0.1, 0.24);
  group.add(head);

  // Heart-shaped bright facial disc + large golden-ringed owl eyes
  const disc = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }),
  );
  disc.scale.set(1.12, 0.92, 0.4);
  disc.position.set(0, 0.1, 0.36);
  group.add(disc);

  addGlossyEyes(group, eyeMat, 0.078, 0.12, 0.41, 0.036, 0xffc83b);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.1, 6), beakMat);
  beak.rotation.x = Math.PI * 0.62;
  beak.position.set(0, 0.07, 0.43);
  group.add(beak);

  // Ear tufts
  for (const s of [-1, 1]) {
    const tuft = new THREE.Mesh(
      new THREE.ConeGeometry(0.042, 0.14, 5),
      wingBrownMat,
    );
    tuft.position.set(s * 0.12, 0.28, 0.22);
    tuft.rotation.z = s * -0.35;
    group.add(tuft);
  }

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.02, -0.26);
  const tailFan = new THREE.Mesh(
    new THREE.ConeGeometry(0.12, 0.26, 6),
    wingBrownMat,
  );
  tailFan.scale.set(1.2, 1.0, 0.25);
  tailFan.rotation.x = -Math.PI * 0.48;
  tailFan.position.z = -0.12;
  tailPivot.add(tailFan);
  group.add(tailPivot);

  const leftWing = buildFeatheredWing(0.72, 0.34, creamMat, wingBrownMat, -1);
  leftWing.position.set(-0.16, 0.05, 0.04);
  const rightWing = buildFeatheredWing(0.72, 0.34, creamMat, wingBrownMat, 1);
  rightWing.position.set(0.16, 0.05, 0.04);
  group.add(leftWing, rightWing);

  return { species: 'owl', group, leftWing, rightWing, tailPivot };
}

// ============================================================================
// 8. DROMEDARY CAMEL (S-curved neck, expressive muzzle, ornate saddle, 4 jointed legs)
// ============================================================================
export function createCamelMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const furMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xd4a464, roughness: 0.82 }),
    { colorHex: 0xffe8b0, power: 2.5, strength: 0.26 },
  );
  const lightFurMat = new THREE.MeshStandardMaterial({
    color: 0xe6c38d,
    roughness: 0.86,
  });
  const blanketMat = new THREE.MeshStandardMaterial({
    color: 0xc4362b,
    roughness: 0.78,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffcf40,
    roughness: 0.35,
    metalness: 0.55,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x453122,
    roughness: 0.7,
  });
  const eyeMat = makeEyeMat();

  // Barrel torso
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.92, 8, 14),
    furMat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 1.24;
  torso.castShadow = true;
  group.add(torso);

  // Prominent conical camel hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), furMat);
  hump.scale.set(0.84, 1.25, 1.05);
  hump.position.set(0, 1.68, -0.06);
  hump.castShadow = true;
  group.add(hump);

  // Ornate woven crimson & gold saddle blanket draped over hump
  const blanket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.47, 0.56, 12, 1, false, -Math.PI * 0.5, Math.PI),
    blanketMat,
  );
  blanket.rotation.z = Math.PI / 2;
  blanket.rotation.y = Math.PI / 2;
  blanket.position.set(0, 1.56, -0.06);
  group.add(blanket);

  const saddleTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.08, 0.68),
    goldTrimMat,
  );
  saddleTrim.position.set(0, 1.62, -0.06);
  group.add(saddleTrim);

  // Graceful S-curved neck + sculpted camel head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.32, 0.64);

  const lowerNeck = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.17, 0.45, 6, 10),
    furMat,
  );
  lowerNeck.rotation.x = 0.85;
  lowerNeck.position.set(0, 0.06, 0.24);
  lowerNeck.castShadow = true;
  headPivot.add(lowerNeck);

  const upperNeck = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.135, 0.52, 6, 10),
    furMat,
  );
  upperNeck.rotation.x = -0.22;
  upperNeck.position.set(0, 0.44, 0.42);
  upperNeck.castShadow = true;
  headPivot.add(upperNeck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), furMat);
  cranium.position.set(0, 0.78, 0.44);
  headPivot.add(cranium);

  const muzzle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.11, 0.28, 6, 10),
    lightFurMat,
  );
  muzzle.rotation.x = Math.PI / 2 + 0.14;
  muzzle.position.set(0, 0.74, 0.68);
  headPivot.add(muzzle);

  addGlossyEyes(headPivot, eyeMat, 0.13, 0.82, 0.54, 0.032);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), furMat);
    ear.scale.set(1.2, 0.75, 0.6);
    ear.position.set(s * 0.16, 0.9, 0.36);
    headPivot.add(ear);
  }
  group.add(headPivot);

  // Tufted swishing tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.28, -0.78);
  const tailShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.025, 0.55, 6),
    furMat,
  );
  tailShaft.rotation.x = 0.25;
  tailShaft.position.set(0, -0.24, -0.06);
  tailPivot.add(tailShaft);
  const tailTuft = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 8, 8),
    hoofMat,
  );
  tailTuft.position.set(0, -0.52, -0.13);
  tailPivot.add(tailTuft);
  group.add(tailPivot);

  // 4 Articulated Long Camel Legs with knees and padded hooves
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.22, 0.46],
    [0.22, 0.46],
    [-0.22, -0.46],
    [0.22, -0.46],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 1.02, lz);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.068, 0.48, 8),
      furMat,
    );
    upper.position.y = -0.24;
    upper.castShadow = true;
    legPivot.add(upper);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), lightFurMat);
    knee.position.y = -0.48;
    legPivot.add(knee);

    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.055, 0.46, 8),
      furMat,
    );
    lower.position.y = -0.72;
    lower.castShadow = true;
    legPivot.add(lower);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.095, 0.09, 10),
      hoofMat,
    );
    pad.position.set(0, -0.97, 0.03);
    legPivot.add(pad);

    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'camel', group, headPivot, tailPivot, legs };
}

// ============================================================================
// 9. GOLDEN EAGLE (White head & tail, curved golden beak, broad primary wings)
// ============================================================================
export function createEagleMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const bodyMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x613a1c, roughness: 0.62 }),
    { colorHex: 0xffcf78, power: 2.5, strength: 0.3 },
  );
  const darkTipMat = new THREE.MeshStandardMaterial({
    color: 0x331d0c,
    roughness: 0.66,
  });
  const whiteHeadMat = new THREE.MeshStandardMaterial({
    color: 0xfbf6ea,
    roughness: 0.5,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    color: 0xffb824,
    roughness: 0.28,
    metalness: 0.2,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 10),
    bodyMat,
  );
  torso.scale.set(0.88, 0.85, 1.65);
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10),
    whiteHeadMat,
  );
  head.position.set(0, 0.07, 0.36);
  group.add(head);

  const beakUpper = new THREE.Mesh(
    new THREE.ConeGeometry(0.052, 0.18, 8),
    beakMat,
  );
  beakUpper.rotation.x = Math.PI * 0.56;
  beakUpper.position.set(0, 0.055, 0.54);
  group.add(beakUpper);

  addGlossyEyes(group, eyeMat, 0.095, 0.1, 0.43, 0.028, 0xffd24c);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.02, -0.34);
  for (let i = -2; i <= 2; i++) {
    const tf = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.4, 6),
      whiteHeadMat,
    );
    tf.scale.set(1.0, 1.0, 0.25);
    tf.rotation.x = -Math.PI * 0.48;
    tf.rotation.y = i * 0.18;
    tf.position.set(i * 0.055, 0, -0.18);
    tailPivot.add(tf);
  }
  group.add(tailPivot);

  const leftWing = buildFeatheredWing(1.05, 0.42, bodyMat, darkTipMat, -1);
  leftWing.position.set(-0.16, 0.05, 0.06);
  const rightWing = buildFeatheredWing(1.05, 0.42, bodyMat, darkTipMat, 1);
  rightWing.position.set(0.16, 0.05, 0.06);
  group.add(leftWing, rightWing);

  return { species: 'eagle', group, leftWing, rightWing, tailPivot };
}

// ============================================================================
// 10. FENNEC FOX (Oversized pink-lined ears, pointed snout, bushy dark-tipped tail, 4 legs)
// ============================================================================
export function createFoxMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const furMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xe6a660, roughness: 0.78 }),
    { colorHex: 0xffecc2, power: 2.4, strength: 0.28 },
  );
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xfdf2dc,
    roughness: 0.85,
  });
  const earInnerMat = new THREE.MeshStandardMaterial({
    color: 0xf5b8b8,
    roughness: 0.72,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x261a14,
    roughness: 0.4,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.36, 8, 10),
    furMat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.34;
  torso.castShadow = true;
  group.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), creamMat);
  chest.position.set(0, 0.33, 0.2);
  group.add(chest);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, 0.29);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), furMat);
  headPivot.add(cranium);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.2, 8), creamMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.025, 0.16);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), darkMat);
  nose.position.set(0, -0.015, 0.26);
  headPivot.add(nose);

  addGlossyEyes(headPivot, eyeMat, 0.08, 0.035, 0.11, 0.028);

  // Oversized Fennec Fox Ears!
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.29, 6), furMat);
    ear.position.set(s * 0.11, 0.21, -0.02);
    ear.rotation.z = s * -0.35;
    headPivot.add(ear);

    const earIn = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.22, 6),
      earInnerMat,
    );
    earIn.position.set(s * 0.11, 0.2, 0.012);
    earIn.rotation.z = s * -0.35;
    headPivot.add(earIn);
  }
  group.add(headPivot);

  // Bushy Fox Tail with dark tip
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.34, -0.3);
  const tailBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.09, 0.32, 6, 8),
    furMat,
  );
  tailBody.rotation.x = -Math.PI * 0.35;
  tailBody.position.set(0, 0.06, -0.2);
  tailPivot.add(tailBody);
  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 8), darkMat);
  tailTip.rotation.x = -Math.PI * 0.35;
  tailTip.position.set(0, 0.14, -0.38);
  tailPivot.add(tailTip);
  group.add(tailPivot);

  // 4 Agile Trotting Legs
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.09, 0.16],
    [0.09, 0.16],
    [-0.09, -0.18],
    [0.09, -0.18],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.24, lz);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.028, 0.24, 7),
      furMat,
    );
    leg.position.y = -0.12;
    legPivot.add(leg);
    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'fox', group, headPivot, tailPivot, legs };
}

// ============================================================================
// 11. SEA TURTLE (Patterned domed shell, head with glossy eyes, 4 rowing flippers)
// ============================================================================
export function createSeaTurtleMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const shellMat = applyNintendoRimLight(
    new THREE.MeshPhysicalMaterial({
      color: 0x2a7d4c,
      roughness: 0.34,
      clearcoat: 0.65,
    }),
    { colorHex: 0xa6ffbf, power: 2.3, strength: 0.32 },
  );
  const scuteMat = new THREE.MeshStandardMaterial({
    color: 0xc49a38,
    roughness: 0.42,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x5fb878,
    roughness: 0.46,
  });
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xe6d699,
    roughness: 0.55,
  });
  const eyeMat = makeEyeMat();

  // Domed Turtle Carapace + Golden Rim & Scutes
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    shellMat,
  );
  dome.scale.set(0.95, 0.68, 1.24);
  dome.castShadow = true;
  group.add(dome);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 8, 18), scuteMat);
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(0.96, 1.24, 1.0);
  group.add(rim);

  for (const [sx, sy, sz] of [
    [0, 0.3, 0.14],
    [0, 0.3, -0.14],
    [-0.19, 0.24, 0],
    [0.19, 0.24, 0],
  ] as Array<[number, number, number]>) {
    const scute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.04, 6),
      scuteMat,
    );
    scute.position.set(sx, sy, sz);
    group.add(scute);
  }

  const plastron = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.38, 0.08, 12),
    bellyMat,
  );
  plastron.scale.set(0.92, 1.0, 1.2);
  plastron.position.y = -0.04;
  group.add(plastron);

  // Extended Turtle Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), skinMat);
  head.scale.set(0.9, 0.85, 1.28);
  head.position.set(0, 0.06, 0.68);
  group.add(head);
  addGlossyEyes(group, eyeMat, 0.105, 0.1, 0.76, 0.032);

  // Front Rowing Flippers
  const flipShape = new THREE.Shape();
  flipShape.moveTo(0, 0.08);
  flipShape.quadraticCurveTo(0.28, 0.1, 0.58, -0.14);
  flipShape.quadraticCurveTo(0.26, -0.16, 0, -0.09);
  flipShape.closePath();

  const buildFlipper = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.38, 0.0, 0.28);
    const geo = new THREE.ExtrudeGeometry(flipShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 1,
    });
    geo.rotateX(Math.PI / 2);
    if (side === -1) geo.scale(-1, 1, 1);
    const mesh = new THREE.Mesh(geo, skinMat);
    pivot.add(mesh);
    return pivot;
  };
  const leftWing = buildFlipper(-1);
  const rightWing = buildFlipper(1);
  group.add(leftWing, rightWing);

  // Back Flippers
  for (const s of [-1, 1]) {
    const backFlip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.05, 0.2, 5, 8),
      skinMat,
    );
    backFlip.rotation.x = Math.PI / 2;
    backFlip.rotation.z = s * 0.5;
    backFlip.position.set(s * 0.26, -0.02, -0.56);
    group.add(backFlip);
  }

  return { species: 'turtle', group, leftWing, rightWing };
}

// ============================================================================
// 12. FRIENDLY SEA WHALE (Curved majestic whale body, ribbed belly, big fluke, mist spout)
// ============================================================================
export function createWhaleMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const whaleBlueMat = applyNintendoRimLight(
    new THREE.MeshPhysicalMaterial({
      color: 0x1e5c8a,
      roughness: 0.26,
      clearcoat: 0.72,
    }),
    { colorHex: 0x8ae8ff, power: 2.4, strength: 0.36 },
  );
  const bellyMat = new THREE.MeshStandardMaterial({
    color: 0xdff2fa,
    roughness: 0.38,
  });
  const spoutMat = new THREE.MeshBasicMaterial({
    color: 0xe6faff,
    transparent: true,
    opacity: 0.65,
  });
  const eyeMat = makeEyeMat();

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 16, 14),
    whaleBlueMat,
  );
  body.scale.set(0.95, 0.88, 2.05);
  body.castShadow = true;
  group.add(body);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 12), bellyMat);
  belly.scale.set(0.94, 0.58, 1.9);
  belly.position.set(0, -0.44, 0.2);
  group.add(belly);

  addGlossyEyes(group, eyeMat, 0.85, 0.08, 1.25, 0.1);

  // Twin Long Pectoral Fins
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.18, 1.15, 6, 10),
      whaleBlueMat,
    );
    fin.rotation.z = s * -1.1;
    fin.rotation.y = s * 0.35;
    fin.position.set(s * 1.15, -0.32, 0.45);
    group.add(fin);
  }

  // Broad Tail Peduncle + Fluke
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.05, -2.0);
  const peduncle = new THREE.Mesh(
    new THREE.ConeGeometry(0.48, 1.4, 10),
    whaleBlueMat,
  );
  peduncle.rotation.x = -Math.PI / 2;
  peduncle.position.z = -0.6;
  tailPivot.add(peduncle);

  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0.25);
  flukeShape.quadraticCurveTo(0.85, 0.1, 1.45, -0.68);
  flukeShape.quadraticCurveTo(0.65, -0.48, 0, -0.25);
  flukeShape.quadraticCurveTo(-0.65, -0.48, -1.45, -0.68);
  flukeShape.quadraticCurveTo(-0.85, 0.1, 0, 0.25);
  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  flukeGeo.rotateX(Math.PI / 2);
  const fluke = new THREE.Mesh(flukeGeo, whaleBlueMat);
  fluke.position.z = -1.25;
  tailPivot.add(fluke);
  group.add(tailPivot);

  // Cute Blowhole Water Spout
  const spout = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.1, 8), spoutMat);
  spout.rotation.x = Math.PI;
  spout.position.set(0, 1.42, 0.55);
  group.add(spout);

  return { species: 'whale', group, tailPivot };
}

// ============================================================================
// 13. NOAH'S ARK ELEPHANT (Flapping fan ears, curving articulated trunk, ivory tusks, 4 pillar legs)
// ============================================================================
export function createElephantMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const skinMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x7e8794, roughness: 0.78 }),
    { colorHex: 0xdce8f7, power: 2.5, strength: 0.26 },
  );
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xd9a0a6,
    roughness: 0.8,
  });
  const tuskMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8e6,
    roughness: 0.25,
    clearcoat: 0.5,
  });
  const nailMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c5,
    roughness: 0.65,
  });
  const eyeMat = makeEyeMat();

  // Sturdy Barrel Body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.66, 16, 14), skinMat);
  body.scale.set(0.95, 0.96, 1.28);
  body.position.y = 1.08;
  body.castShadow = true;
  group.add(body);

  // Sculpted Elephant Head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.28, 0.84);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), skinMat);
  cranium.castShadow = true;
  headPivot.add(cranium);

  addGlossyEyes(headPivot, eyeMat, 0.25, 0.08, 0.34, 0.048);

  // Twin Ivory Tusks
  for (const s of [-1, 1]) {
    const tusk = new THREE.Mesh(
      new THREE.ConeGeometry(0.052, 0.44, 8),
      tuskMat,
    );
    tusk.rotation.x = Math.PI * 0.44;
    tusk.rotation.z = s * -0.22;
    tusk.position.set(s * 0.16, -0.18, 0.44);
    headPivot.add(tusk);
  }

  // Big Flapping Fan Ears (reusing leftWing/rightWing for animation!)
  const earShape = new THREE.Shape();
  earShape.moveTo(0, 0.24);
  earShape.quadraticCurveTo(0.45, 0.36, 0.52, -0.02);
  earShape.quadraticCurveTo(0.42, -0.36, 0.08, -0.28);
  earShape.closePath();

  const buildEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.36, 0.08, -0.06);
    const geo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 1,
    });
    if (side === -1) geo.scale(-1, 1, 1);
    const earMesh = new THREE.Mesh(geo, skinMat);
    earMesh.castShadow = true;
    pivot.add(earMesh);

    const inner = new THREE.Mesh(
      new THREE.CircleGeometry(0.24, 10),
      innerEarMat,
    );
    inner.position.set(side * 0.24, 0.0, 0.055);
    pivot.add(inner);
    pivot.rotation.y = side * -0.45;
    return pivot;
  };
  const leftWing = buildEar(-1);
  const rightWing = buildEar(1);
  headPivot.add(leftWing, rightWing);

  // Articulated Multi-Segment Trunk
  const trunkPivot = new THREE.Group();
  trunkPivot.position.set(0, -0.08, 0.4);
  for (let i = 0; i < 4; i++) {
    const r = 0.13 - i * 0.02;
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r * 0.88, 0.26, 10),
      skinMat,
    );
    seg.position.set(0, -i * 0.21, i * 0.075);
    seg.rotation.x = 0.25 + i * 0.18;
    seg.castShadow = true;
    trunkPivot.add(seg);
  }
  headPivot.add(trunkPivot);
  group.add(headPivot);

  // Tufted Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.04, -0.82);
  const tail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.025, 0.54, 6),
    skinMat,
  );
  tail.position.set(0, -0.24, -0.06);
  tail.rotation.x = 0.2;
  tailPivot.add(tail);
  group.add(tailPivot);

  // 4 Sturdy Pillar Legs with Toenails
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.36, 0.42],
    [0.36, 0.42],
    [-0.36, -0.44],
    [0.36, -0.44],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.72, lz);
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.19, 0.72, 10),
      skinMat,
    );
    pillar.position.y = -0.36;
    pillar.castShadow = true;
    legPivot.add(pillar);

    for (const nx of [-0.07, 0, 0.07]) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), nailMat);
      nail.position.set(nx, -0.69, 0.17);
      legPivot.add(nail);
    }
    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'elephant', group, headPivot, trunkPivot, leftWing, rightWing, tailPivot, legs };
}

// ============================================================================
// 14. GOLDEN LION (Radial sculpted mane, muscular body, tufted tail, paws)
// ============================================================================
export function createLionMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const coatMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xe3a849, roughness: 0.72 }),
    { colorHex: 0xfff0b3, power: 2.5, strength: 0.3 },
  );
  const maneMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x8f4318, roughness: 0.86 }),
    { colorHex: 0xffb35c, power: 2.4, strength: 0.28 },
  );
  const muzzleMat = new THREE.MeshStandardMaterial({
    color: 0xf7dfae,
    roughness: 0.75,
  });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0x3b2016,
    roughness: 0.45,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.72, 8, 12),
    coatMat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.76;
  torso.castShadow = true;
  group.add(torso);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.96, 0.56);

  // Lush Radial Mane Ring (10 overlapping sculpted puffs!)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), maneMat);
    tuft.position.set(Math.cos(a) * 0.25, Math.sin(a) * 0.25, -0.02);
    tuft.castShadow = true;
    headPivot.add(tuft);
  }
  const maneCore = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), maneMat);
  maneCore.position.set(0, 0, -0.08);
  headPivot.add(maneCore);

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), coatMat);
  face.position.set(0, 0.0, 0.08);
  headPivot.add(face);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), muzzleMat);
  snout.scale.set(1.15, 0.85, 1.05);
  snout.position.set(0, -0.06, 0.24);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.055, 6), noseMat);
  nose.rotation.x = Math.PI;
  nose.position.set(0, -0.02, 0.34);
  headPivot.add(nose);

  addGlossyEyes(headPivot, eyeMat, 0.1, 0.05, 0.26, 0.034, 0xf2a922);

  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), coatMat);
    ear.position.set(s * 0.18, 0.22, 0.04);
    headPivot.add(ear);
  }
  group.add(headPivot);

  // Swishing Lion Tail with dark brown tuft
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.78, -0.58);
  const tailShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.024, 0.65, 6),
    coatMat,
  );
  tailShaft.rotation.x = 0.55;
  tailShaft.position.set(0, -0.18, -0.24);
  tailPivot.add(tailShaft);
  const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), maneMat);
  tuft.scale.set(0.85, 1.3, 0.85);
  tuft.position.set(0, -0.42, -0.45);
  tailPivot.add(tuft);
  group.add(tailPivot);

  // 4 Pawed Legs
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.18, 0.34],
    [0.18, 0.34],
    [-0.18, -0.34],
    [0.18, -0.34],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.56, lz);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.068, 0.52, 8),
      coatMat,
    );
    leg.position.y = -0.26;
    leg.castShadow = true;
    legPivot.add(leg);

    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), muzzleMat);
    paw.scale.set(1.0, 0.65, 1.35);
    paw.position.set(0, -0.52, 0.04);
    legPivot.add(paw);

    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'lion', group, headPivot, tailPivot, legs };
}

// ============================================================================
// 15. GIRAFFE (Tall spotted neck, ossicone horns, slender legs, tufted tail)
// ============================================================================
export function createGiraffeMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const coatMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xf0be59, roughness: 0.74 }),
    { colorHex: 0xfff5c7, power: 2.5, strength: 0.28 },
  );
  const spotMat = new THREE.MeshStandardMaterial({
    color: 0x7d451c,
    roughness: 0.78,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x3b2416,
    roughness: 0.65,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.68, 8, 12),
    coatMat,
  );
  torso.rotation.x = Math.PI / 2 - 0.14;
  torso.position.y = 1.38;
  torso.castShadow = true;
  group.add(torso);

  // Iconic Brown Giraffe Spots on Body
  for (const [sx, sy, sz] of [
    [0.28, 1.44, 0.15],
    [-0.28, 1.4, 0.18],
    [0.29, 1.32, -0.18],
    [-0.29, 1.35, -0.15],
    [0.16, 1.62, 0.04],
    [-0.18, 1.58, -0.08],
  ] as Array<[number, number, number]>) {
    const spot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 7, 7), spotMat);
    spot.scale.set(0.55, 1.0, 1.15);
    spot.position.set(sx, sy, sz);
    group.add(spot);
  }

  // Tall Upright Neck + Head + Ossicones
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.56, 0.42);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.19, 1.45, 10),
    coatMat,
  );
  neck.rotation.x = 0.16;
  neck.position.set(0, 0.68, 0.12);
  neck.castShadow = true;
  headPivot.add(neck);

  // Spots & short mane along neck
  for (let i = 0; i < 4; i++) {
    const nSpot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), spotMat);
    nSpot.position.set((i % 2 === 0 ? 1 : -1) * 0.11, 0.25 + i * 0.3, 0.08 + i * 0.04);
    headPivot.add(nSpot);

    const maneBit = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.08), spotMat);
    maneBit.position.set(0, 0.28 + i * 0.28, -0.02 + i * 0.04);
    headPivot.add(maneBit);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), coatMat);
  head.position.set(0, 1.42, 0.24);
  headPivot.add(head);

  const muzzle = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.085, 0.22, 6, 8),
    coatMat,
  );
  muzzle.rotation.x = Math.PI / 2 + 0.18;
  muzzle.position.set(0, 1.37, 0.42);
  headPivot.add(muzzle);

  addGlossyEyes(headPivot, eyeMat, 0.11, 1.46, 0.32, 0.03);

  // Ossicones (giraffe horns) + side ears
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.026, 0.16, 6),
      coatMat,
    );
    horn.position.set(s * 0.06, 1.62, 0.22);
    headPivot.add(horn);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 7, 7), spotMat);
    tip.position.set(s * 0.06, 1.71, 0.22);
    headPivot.add(tip);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.14, 6), coatMat);
    ear.rotation.z = s * -1.15;
    ear.position.set(s * 0.19, 1.49, 0.18);
    headPivot.add(ear);
  }
  group.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.28, -0.56);
  const tailShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.02, 0.56, 6),
    coatMat,
  );
  tailShaft.position.y = -0.28;
  tailPivot.add(tailShaft);
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.055, 7, 7), spotMat);
  tailTuft.position.y = -0.56;
  tailPivot.add(tailTuft);
  group.add(tailPivot);

  // 4 Long Slender Giraffe Legs
  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.17, 0.34],
    [0.17, 0.34],
    [-0.17, -0.34],
    [0.17, -0.34],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 1.15, lz);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.048, 1.08, 8),
      coatMat,
    );
    leg.position.y = -0.54;
    leg.castShadow = true;
    legPivot.add(leg);
    const hoof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.064, 0.09, 8),
      hoofMat,
    );
    hoof.position.y = -1.11;
    legPivot.add(hoof);
    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'giraffe', group, headPivot, tailPivot, legs };
}

// ============================================================================
// 16. CELESTIAL GOLDEN DEER / GAZELLE (Graceful body, branching golden antlers)
// ============================================================================
export function createGoldenDeerMesh(scale = 1.0): AnimalRig {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const fawnMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0xd4945a, roughness: 0.68 }),
    { colorHex: 0xfff3c4, power: 2.3, strength: 0.34 },
  );
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xfdf8ee,
    roughness: 0.78,
  });
  const antlerMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd54f,
    emissive: 0xb87400,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.75,
  });
  const hoofMat = new THREE.MeshStandardMaterial({
    color: 0x3b281c,
    roughness: 0.6,
  });
  const eyeMat = makeEyeMat();

  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.25, 0.64, 8, 12),
    fawnMat,
  );
  torso.rotation.x = Math.PI / 2;
  torso.position.y = 0.88;
  torso.castShadow = true;
  group.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), whiteMat);
  belly.scale.set(0.9, 0.6, 1.9);
  belly.position.set(0, 0.76, 0);
  group.add(belly);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.02, 0.42);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.13, 0.5, 8),
    fawnMat,
  );
  neck.rotation.x = 0.22;
  neck.position.set(0, 0.22, 0.06);
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), fawnMat);
  head.position.set(0, 0.48, 0.14);
  headPivot.add(head);

  const snout = new THREE.Mesh(
    new THREE.ConeGeometry(0.075, 0.2, 8),
    whiteMat,
  );
  snout.rotation.x = Math.PI / 2 + 0.12;
  snout.position.set(0, 0.44, 0.3);
  headPivot.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.028, 7, 7), hoofMat);
  nose.position.set(0, 0.44, 0.4);
  headPivot.add(nose);

  addGlossyEyes(headPivot, eyeMat, 0.095, 0.51, 0.22, 0.03);

  // Upright Ears + Branching Golden Antlers
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 6), fawnMat);
    ear.rotation.z = s * -0.58;
    ear.position.set(s * 0.14, 0.58, 0.08);
    headPivot.add(ear);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.024, 0.36, 6),
      antlerMat,
    );
    beam.position.set(s * 0.09, 0.74, 0.12);
    beam.rotation.z = s * -0.36;
    beam.rotation.x = -0.15;
    headPivot.add(beam);

    const tine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.018, 0.18, 6),
      antlerMat,
    );
    tine.position.set(s * 0.17, 0.84, 0.16);
    tine.rotation.z = s * 0.25;
    tine.rotation.x = 0.4;
    headPivot.add(tine);
  }
  group.add(headPivot);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.92, -0.46);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), whiteMat);
  tail.rotation.x = -0.4;
  tailPivot.add(tail);
  group.add(tailPivot);

  const legs: THREE.Object3D[] = [];
  for (const [lx, lz] of [
    [-0.14, 0.28],
    [0.14, 0.28],
    [-0.14, -0.28],
    [0.14, -0.28],
  ] as Array<[number, number]>) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.72, lz);
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.036, 0.66, 8),
      fawnMat,
    );
    leg.position.y = -0.33;
    leg.castShadow = true;
    legPivot.add(leg);
    const hoof = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.044, 0.07, 8),
      hoofMat,
    );
    hoof.position.y = -0.68;
    legPivot.add(hoof);
    group.add(legPivot);
    legs.push(legPivot);
  }

  return { species: 'deer', group, headPivot, tailPivot, legs };
}

/**
 * Animates articulated sub-parts (wings, tails, legs, claws, trunk, head bob)
 * so every animal moves with lifelike charm.
 */
export function animateAnimalRig(
  rig: AnimalRig,
  time: number,
  phase: number,
  gaitSpeed = 1.0,
): void {
  const t = time * gaitSpeed + phase;

  if (rig.species === 'dolphin' || rig.species === 'whale') {
    if (rig.tailPivot) {
      rig.tailPivot.rotation.x = Math.sin(time * 5.2 + phase) * 0.42;
    }
  } else if (rig.species === 'axolotl') {
    if (rig.tailPivot) {
      rig.tailPivot.rotation.y = Math.sin(time * 7.5 + phase) * 0.45;
    }
  } else if (rig.species === 'crab') {
    if (rig.leftClaw) {
      rig.leftClaw.rotation.y = Math.sin(time * 4.8 + phase) * 0.24;
    }
    if (rig.rightClaw) {
      rig.rightClaw.rotation.y = -Math.sin(time * 4.8 + phase + 0.6) * 0.24;
    }
    if (rig.legs) {
      for (let i = 0; i < rig.legs.length; i++) {
        rig.legs[i].rotation.y = Math.sin(time * 12 + phase + i * 1.1) * 0.22;
      }
    }
  } else if (rig.species === 'turtle') {
    const row = Math.sin(time * 3.4 + phase) * 0.42;
    if (rig.leftWing) {
      rig.leftWing.rotation.z = row * 0.5;
      rig.leftWing.rotation.y = row;
    }
    if (rig.rightWing) {
      rig.rightWing.rotation.z = -row * 0.5;
      rig.rightWing.rotation.y = -row;
    }
  } else if (
    rig.species === 'dove' ||
    rig.species === 'bat' ||
    rig.species === 'owl' ||
    rig.species === 'eagle'
  ) {
    const freq =
      rig.species === 'bat'
        ? 14
        : rig.species === 'dove'
          ? 11
          : rig.species === 'owl'
            ? 8.5
            : 6.5;
    const amp = rig.species === 'eagle' ? 0.36 : 0.58;
    const flap = Math.sin(time * freq + phase) * amp;
    if (rig.leftWing) rig.leftWing.rotation.z = flap;
    if (rig.rightWing) rig.rightWing.rotation.z = -flap;
    if (rig.tailPivot) rig.tailPivot.rotation.x = Math.sin(time * 3.5 + phase) * 0.1;
  } else if (rig.species === 'elephant') {
    const earFlap = Math.sin(time * 2.4 + phase) * 0.16;
    if (rig.leftWing) rig.leftWing.rotation.y = 0.45 + earFlap;
    if (rig.rightWing) rig.rightWing.rotation.y = -0.45 - earFlap;
    if (rig.trunkPivot) {
      rig.trunkPivot.rotation.x = Math.sin(time * 1.9 + phase) * 0.28;
    }
    if (rig.tailPivot) rig.tailPivot.rotation.z = Math.sin(time * 3.8 + phase) * 0.2;
    if (rig.legs && rig.legs.length === 4) {
      const stride = Math.sin(t * 2.2) * 0.22;
      rig.legs[0].rotation.x = stride;
      rig.legs[3].rotation.x = stride;
      rig.legs[1].rotation.x = -stride;
      rig.legs[2].rotation.x = -stride;
    }
  } else {
    // Quadrupeds: lamb, camel, fox, lion, giraffe, deer
    const strideFreq =
      rig.species === 'fox'
        ? 7.0
        : rig.species === 'lamb' || rig.species === 'deer'
          ? 5.0
          : 3.2;
    const strideAmp =
      rig.species === 'camel' || rig.species === 'giraffe' ? 0.28 : 0.38;
    const stride = Math.sin(t * strideFreq) * strideAmp;
    if (rig.legs && rig.legs.length === 4) {
      rig.legs[0].rotation.x = stride;
      rig.legs[3].rotation.x = stride;
      rig.legs[1].rotation.x = -stride;
      rig.legs[2].rotation.x = -stride;
    }
    if (rig.headPivot) {
      rig.headPivot.rotation.x = Math.sin(time * 2.2 + phase) * 0.08;
    }
    if (rig.tailPivot) {
      rig.tailPivot.rotation.z = Math.sin(time * 4.5 + phase) * 0.22;
    }
  }
}
