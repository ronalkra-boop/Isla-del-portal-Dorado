import * as THREE from 'three';
import {
  ARK_HULL_BOUNDS,
  ARK_NORTH_BRIDGE_BOUNDS,
  ARK_PORTAL_POS,
  ARK_RAFT_PILLARS,
  ARK_SOUTH_RAMP_BOUNDS,
  TERRAIN_SIZE,
  getArkGroundHeight,
  getArkNaturalHeight,
  type BouncyMushroomDef,
  type MagicStarDef,
  type NpcDef,
  type SolidCollider,
  type SunGemDef,
  type WindRingDef,
} from '../phase1Logic';
import {
  applyNintendoRimLight,
  createAmbientMotesPool,
} from '../nintendoVisuals';
import {
  createGodRayMaterial,
  createPortalMaterial,
} from '../shaders';
import {
  createClothFabricTextures,
  createGrassTerrainTextures,
  createLeafFrondTextures,
  createPalmBarkTextures,
  createTempleStoneTextures,
  createWoodPlankTextures,
} from '../textures';
import {
  animateSharedWorldEntities,
  createBiblicalTreasureChest,
  createFriendlyNpcMesh,
  createSparklePool,
  createStarVisuals,
  createWindRingVisuals,
  seededRand,
  type MushroomVisual,
  type WorldBuildResult,
} from './islandWorld';
import {
  animateAnimalRig,
  createDolphinMesh,
  createDoveMesh,
  createElephantMesh,
  createGiraffeMesh,
  createLambMesh,
  createLionMesh,
  createSeaTurtleMesh,
  createWhaleMesh,
  type AnimalRig,
} from './animals';

interface ArkCreature {
  kind:
    | 'elephant'
    | 'lion'
    | 'giraffe'
    | 'lamb'
    | 'dolphin'
    | 'turtle'
    | 'whale'
    | 'dove';
  rig: AnimalRig;
  originX: number;
  originY: number;
  originZ: number;
  phase: number;
  radius: number;
  speed: number;
  collider?: SolidCollider;
}

function buildNoahsArk(
  worldGroup: THREE.Group,
  staticColliders: SolidCollider[],
  woodMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
  cabinMat: THREE.MeshStandardMaterial,
  goldMat: THREE.MeshStandardMaterial,
  bannerMat: THREE.MeshStandardMaterial,
): { lanterns: THREE.Mesh[]; flags: THREE.Mesh[] } {
  const arkGroup = new THREE.Group();
  const lanterns: THREE.Mesh[] = [];
  const flags: THREE.Mesh[] = [];

  const hullLen = ARK_HULL_BOUNDS.maxZ - ARK_HULL_BOUNDS.minZ; // 37.5
  const hullMidZ = (ARK_HULL_BOUNDS.maxZ + ARK_HULL_BOUNDS.minZ) * 0.5; // -0.25
  const deckY = ARK_HULL_BOUNDS.deckY; // 5.4

  // Tapered monumental cedar hull built in stepped vertical strakes so silhouette looks unmistakably boat-like
  const hullLevels = [
    { y: 0.4, h: 1.5, scaleX: 0.72, scaleZ: 0.88, mat: darkWoodMat },
    { y: 1.9, h: 1.6, scaleX: 0.88, scaleZ: 0.94, mat: woodMat },
    { y: 3.5, h: 1.9, scaleX: 1.0, scaleZ: 1.0, mat: woodMat },
  ];

  // Extruded pointed-bow / tapered-stern hull cross-section shape
  const hullShape = new THREE.Shape();
  const halfW = ARK_HULL_BOUNDS.maxX; // 9.5
  const halfL = hullLen * 0.5; // 18.75
  hullShape.moveTo(0, -halfL - 2.6);
  hullShape.quadraticCurveTo(halfW * 0.95, -halfL * 0.72, halfW, -halfL * 0.42);
  hullShape.lineTo(halfW, halfL * 0.42);
  hullShape.quadraticCurveTo(halfW * 0.95, halfL * 0.72, 0, halfL + 2.6);
  hullShape.quadraticCurveTo(-halfW * 0.95, halfL * 0.72, -halfW, halfL * 0.42);
  hullShape.lineTo(-halfW, -halfL * 0.42);
  hullShape.quadraticCurveTo(-halfW * 0.95, -halfL * 0.72, 0, -halfL - 2.6);

  for (const lvl of hullLevels) {
    const geo = new THREE.ExtrudeGeometry(hullShape, {
      depth: lvl.h,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.16,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, lvl.mat);
    mesh.scale.set(lvl.scaleX, 1, lvl.scaleZ);
    mesh.position.set(0, lvl.y + lvl.h, hullMidZ);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    arkGroup.add(mesh);
  }

  // Flat walkable planked upper deck surface aligned strictly at deckY = 5.4
  const deckGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.28,
    bevelEnabled: false,
  });
  deckGeo.rotateX(Math.PI / 2);
  const deckMesh = new THREE.Mesh(deckGeo, cabinMat);
  deckMesh.scale.set(0.99, 1, 0.99);
  deckMesh.position.set(0, deckY, hullMidZ);
  deckMesh.receiveShadow = true;
  arkGroup.add(deckMesh);

  // Heavy outer timber rib knees along port & starboard flanks + brass portholes
  const portLightMat = new THREE.MeshStandardMaterial({
    color: 0xffdf7a,
    emissive: 0xffa629,
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  for (let z = -11; z <= 11; z += 3.6) {
    for (const side of [-1, 1]) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 5.2, 0.55),
        darkWoodMat,
      );
      rib.position.set(side * (halfW - 0.12), 2.9, z);
      rib.rotation.z = side * -0.09;
      rib.castShadow = true;
      arkGroup.add(rib);

      const portholeFrame = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.08, 8, 16),
        goldMat,
      );
      portholeFrame.position.set(side * (halfW + 0.05), 3.6, z + 1.8);
      portholeFrame.rotation.y = Math.PI / 2;
      arkGroup.add(portholeFrame);

      const glass = new THREE.Mesh(
        new THREE.CircleGeometry(0.38, 12),
        portLightMat,
      );
      glass.position.set(side * (halfW + 0.07), 3.6, z + 1.8);
      glass.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      arkGroup.add(glass);
    }
  }

  // Carved golden olive-branch figurehead at the Ark Bow & Stern
  for (const endZ of [ARK_HULL_BOUNDS.minZ - 2.3, ARK_HULL_BOUNDS.maxZ + 2.3]) {
    const prow = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 2.4, 1.3),
      darkWoodMat,
    );
    prow.position.set(0, deckY + 0.6, endZ);
    prow.rotation.x = endZ < 0 ? -0.35 : 0.35;
    arkGroup.add(prow);

    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), goldMat);
    crest.position.set(0, deckY + 2.0, endZ + (endZ < 0 ? -0.45 : 0.45));
    arkGroup.add(crest);
  }

  // Deck railing posts (leaving clean open gateways for South Ramp, North Gangway & East Walkway)
  for (const side of [-1, 1]) {
    for (let z = -14; z <= 14; z += 4.0) {
      if (side === 1 && z >= -6 && z <= 0) continue; // East walkway gate
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 1.15, 8),
        darkWoodMat,
      );
      post.position.set(side * (halfW - 0.5), deckY + 0.55, z);
      arkGroup.add(post);

      if (Math.abs(z) % 8 < 1.5) {
        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 8, 8),
          portLightMat,
        );
        lamp.position.set(side * (halfW - 0.5), deckY + 1.25, z);
        arkGroup.add(lamp);
        lanterns.push(lamp);
      }
    }
  }

  // Walkable Upper Wooden Ark Cabin (matching cabinMinX..cabinMaxX, cabinMinZ..cabinMaxZ, roof at 8.6)
  const cabW = ARK_HULL_BOUNDS.cabinMaxX - ARK_HULL_BOUNDS.cabinMinX; // 10.4
  const cabL = ARK_HULL_BOUNDS.cabinMaxZ - ARK_HULL_BOUNDS.cabinMinZ; // 18.0
  const cabH = ARK_HULL_BOUNDS.cabinRoofY - deckY; // 3.2
  const cabCenterZ = (ARK_HULL_BOUNDS.cabinMaxZ + ARK_HULL_BOUNDS.cabinMinZ) * 0.5; // -1.5

  const cabinBody = new THREE.Mesh(
    new THREE.BoxGeometry(cabW, cabH - 0.15, cabL),
    cabinMat,
  );
  cabinBody.position.set(0, deckY + (cabH - 0.15) * 0.5, cabCenterZ);
  cabinBody.castShadow = true;
  cabinBody.receiveShadow = true;
  arkGroup.add(cabinBody);

  // Flat walkable cabin roof terrace + skylight clerestory trim
  const cabinRoof = new THREE.Mesh(
    new THREE.BoxGeometry(cabW + 0.6, 0.28, cabL + 0.6),
    darkWoodMat,
  );
  cabinRoof.position.set(0, ARK_HULL_BOUNDS.cabinRoofY - 0.14, cabCenterZ);
  cabinRoof.castShadow = true;
  cabinRoof.receiveShadow = true;
  arkGroup.add(cabinRoof);

  // Glowing Ark cabin windows along both sides (Genesis 6:16 skylight row)
  for (let wz = ARK_HULL_BOUNDS.cabinMinZ + 2.2; wz <= ARK_HULL_BOUNDS.cabinMaxZ - 2.2; wz += 3.2) {
    for (const side of [-1, 1]) {
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.9, 1.4),
        portLightMat,
      );
      win.position.set(side * (cabW * 0.5 + 0.04), deckY + 1.85, wz);
      arkGroup.add(win);
    }
  }

  // Sloped timber stair ramp from main deck (z=13.5, y=5.4) up to Cabin Roof (z=7.5, y=8.6)
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 0.24, 0.65),
      darkWoodMat,
    );
    step.position.set(0, THREE.MathUtils.lerp(deckY + 0.1, ARK_HULL_BOUNDS.cabinRoofY - 0.1, t), 13.3 - t * 5.8);
    step.castShadow = true;
    step.receiveShadow = true;
    arkGroup.add(step);
  }

  // Twin carved cedar pennant masts flanking the Ark cabin roof (leaving center Rainbow Arch unobstructed!)
  const pennantShape = new THREE.Shape();
  pennantShape.moveTo(0, 0.85);
  pennantShape.lineTo(2.4, 0.35);
  pennantShape.lineTo(0, -0.35);
  pennantShape.closePath();
  const pennantGeo = new THREE.ShapeGeometry(pennantShape);
  const pennantMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0x92400e,
    emissiveIntensity: 0.18,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  for (const side of [-1, 1]) {
    const mastX = side * 4.55;
    const mastZ = cabCenterZ - 1.5;
    const mast = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.22, 6.2, 8),
      darkWoodMat,
    );
    mast.position.set(mastX, ARK_HULL_BOUNDS.cabinRoofY + 3.1, mastZ);
    mast.castShadow = true;
    arkGroup.add(mast);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), goldMat);
    finial.position.set(mastX, ARK_HULL_BOUNDS.cabinRoofY + 6.3, mastZ);
    arkGroup.add(finial);

    const pennant = new THREE.Mesh(pennantGeo, pennantMat);
    pennant.position.set(mastX, ARK_HULL_BOUNDS.cabinRoofY + 5.1, mastZ);
    pennant.rotation.y = side > 0 ? 0.15 : Math.PI - 0.15;
    arkGroup.add(pennant);
    flags.push(pennant);

    staticColliders.push({
      x: mastX,
      z: mastZ,
      radius: 0.32,
      minY: ARK_HULL_BOUNDS.cabinRoofY,
      maxY: ARK_HULL_BOUNDS.cabinRoofY + 6.5,
      kind: 'structure',
    });
  }

  // South Wooden Boarding Ramp (ARK_SOUTH_RAMP_BOUNDS: x -4.2..4.2, z 18..29, y 3.0 -> 5.4)
  const southRampLen = ARK_SOUTH_RAMP_BOUNDS.maxZ - ARK_SOUTH_RAMP_BOUNDS.minZ;
  const southRampDy = ARK_SOUTH_RAMP_BOUNDS.endY - ARK_SOUTH_RAMP_BOUNDS.startY;
  const southRampHyp = Math.hypot(southRampLen, southRampDy);
  const southRampPitch = Math.atan2(southRampDy, southRampLen);
  const southRamp = new THREE.Mesh(
    new THREE.BoxGeometry(
      ARK_SOUTH_RAMP_BOUNDS.maxX - ARK_SOUTH_RAMP_BOUNDS.minX,
      0.34,
      southRampHyp + 0.4,
    ),
    woodMat,
  );
  southRamp.position.set(
    0,
    (ARK_SOUTH_RAMP_BOUNDS.startY + ARK_SOUTH_RAMP_BOUNDS.endY) * 0.5 - 0.16,
    (ARK_SOUTH_RAMP_BOUNDS.minZ + ARK_SOUTH_RAMP_BOUNDS.maxZ) * 0.5,
  );
  southRamp.rotation.x = southRampPitch;
  southRamp.castShadow = true;
  southRamp.receiveShadow = true;
  arkGroup.add(southRamp);

  // Boarding ramp side rails & rope posts
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const rz = THREE.MathUtils.lerp(
        ARK_SOUTH_RAMP_BOUNDS.maxZ,
        ARK_SOUTH_RAMP_BOUNDS.minZ,
        t,
      );
      const ry = THREE.MathUtils.lerp(
        ARK_SOUTH_RAMP_BOUNDS.startY,
        ARK_SOUTH_RAMP_BOUNDS.endY,
        t,
      );
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 1.05, 8),
        darkWoodMat,
      );
      post.position.set(side * 4.05, ry + 0.5, rz);
      arkGroup.add(post);
    }
  }

  // North Wooden Gangway Bridge (ARK_NORTH_BRIDGE_BOUNDS: x -3.6..3.6, z -35..-18.5)
  const plankCount = 24;
  for (let i = 0; i < plankCount; i++) {
    const t = i / (plankCount - 1);
    const bz = THREE.MathUtils.lerp(
      ARK_NORTH_BRIDGE_BOUNDS.maxZ,
      ARK_NORTH_BRIDGE_BOUNDS.minZ,
      t,
    );
    const by =
      THREE.MathUtils.lerp(
        ARK_NORTH_BRIDGE_BOUNDS.southY,
        ARK_NORTH_BRIDGE_BOUNDS.northY,
        t,
      ) +
      Math.sin(t * Math.PI) * 0.45;
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.24, 0.72),
      i % 2 === 0 ? woodMat : darkWoodMat,
    );
    plank.position.set(0, by - 0.12, bz);
    plank.castShadow = true;
    plank.receiveShadow = true;
    arkGroup.add(plank);

    if (i % 5 === 0) {
      for (const side of [-1, 1]) {
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.13, 1.0, 8),
          darkWoodMat,
        );
        p.position.set(side * 3.45, by + 0.45, bz);
        arkGroup.add(p);
      }
    }
  }

  // East Wooden Walkway linking Ark Starboard to East Lagoon Beach (x 8.5..17.5, z -4.8..-1.2)
  const eastPlanks = 14;
  for (let i = 0; i < eastPlanks; i++) {
    const t = i / (eastPlanks - 1);
    const ex = THREE.MathUtils.lerp(8.5, 17.5, t);
    const ey = THREE.MathUtils.lerp(deckY, 2.55, t);
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.22, 3.6),
      i % 2 === 0 ? woodMat : darkWoodMat,
    );
    plank.position.set(ex, ey - 0.1, -3.0);
    plank.castShadow = true;
    plank.receiveShadow = true;
    arkGroup.add(plank);
  }

  worldGroup.add(arkGroup);
  return { lanterns, flags };
}

function buildRainbowSanctuary(
  worldGroup: THREE.Group,
  staticColliders: SolidCollider[],
  stoneMat: THREE.MeshStandardMaterial,
  goldMat: THREE.MeshStandardMaterial,
): {
  portalMaterial: THREE.ShaderMaterial;
  portalCore: THREE.Mesh;
  portalLight: THREE.PointLight;
  rainbowGroup: THREE.Group;
} {
  const sanctGroup = new THREE.Group();
  sanctGroup.position.set(ARK_PORTAL_POS.x, 11.2, ARK_PORTAL_POS.z);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(18.0, 2.4, 11.0), stoneMat);
  plinth.position.set(0, -0.4, -1.0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  sanctGroup.add(plinth);

  for (const sx of [-5.8, -2.9, 2.9, 5.8]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.68, 6.2, 14),
      stoneMat,
    );
    col.position.set(sx, 3.8, 0.8);
    col.castShadow = true;
    sanctGroup.add(col);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.42), goldMat);
    cap.position.set(sx, 6.95, 0.8);
    sanctGroup.add(cap);

    staticColliders.push({
      x: ARK_PORTAL_POS.x + sx,
      z: ARK_PORTAL_POS.z + 0.8,
      radius: 0.74,
      minY: 10.6,
      maxY: 18.6,
      kind: 'structure',
    });
  }

  const archLintel = new THREE.Mesh(
    new THREE.BoxGeometry(14.6, 1.15, 2.2),
    stoneMat,
  );
  archLintel.position.set(0, 7.6, 0.8);
  archLintel.castShadow = true;
  sanctGroup.add(archLintel);

  const portalMaterial = createPortalMaterial();
  const portalPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 4.8),
    portalMaterial,
  );
  portalPlane.position.set(0, 3.3, 1.0);
  sanctGroup.add(portalPlane);

  const portalCore = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 3.8),
    new THREE.MeshBasicMaterial({
      color: 0xffd564,
      transparent: true,
      opacity: 0.76,
      side: THREE.DoubleSide,
    }),
  );
  portalCore.position.set(0, 3.3, 0.8);
  sanctGroup.add(portalCore);

  const portalLight = new THREE.PointLight(0xffbe42, 8.2, 34, 1.4);
  portalLight.position.set(0, 3.8, 2.8);
  sanctGroup.add(portalLight);

  // Monumental 7-Color 3D Covenant Rainbow Arch towering over the North Sanctuary
  const rainbowGroup = new THREE.Group();
  rainbowGroup.position.set(0, -1.5, 4.5);
  const rainbowColors = [
    0xef4444, // Red
    0xf97316, // Orange
    0xfacc15, // Yellow
    0x22c55e, // Green
    0x06b6d4, // Cyan / Sky
    0x3b82f6, // Blue
    0x8b5cf6, // Violet
  ];
  rainbowColors.forEach((hex, idx) => {
    const r = 16.5 - idx * 0.62;
    const mat = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.42,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
    });
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.34, 10, 48, Math.PI),
      mat,
    );
    rainbowGroup.add(band);
  });
  sanctGroup.add(rainbowGroup);

  worldGroup.add(sanctGroup);
  return { portalMaterial, portalCore, portalLight, rainbowGroup };
}

function buildArkCreatures(worldGroup: THREE.Group): ArkCreature[] {
  const creatures: ArkCreature[] = [];

  // 1. Pair of Sculpted Elephants on the South Harbor & Ark Boarding Approach
  (
    [
      [-7.2, 33.5, 0.2],
      [-5.4, 2.5, 2.4],
    ] as Array<[number, number, number]>
  ).forEach(([ex, ez, phase]) => {
    const rig = createElephantMesh(1.02);
    const ey = getArkGroundHeight(ex, ez);
    rig.group.position.set(ex, ey, ez);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'elephant',
      rig,
      originX: ex,
      originY: ey,
      originZ: ez,
      phase,
      radius: 1.8,
      speed: 0.42,
      collider: {
        x: ex,
        z: ez,
        radius: 1.05,
        minY: ey - 0.3,
        maxY: ey + 2.3,
        kind: 'animal',
      },
    });
  });

  // 2. Pair of Sculpted Giraffes standing proudly beside the Ark & South Harbor
  (
    [
      [6.8, 12.2, 0.7],
      [7.1, -9.5, 2.9],
    ] as Array<[number, number, number]>
  ).forEach(([gx, gz, phase]) => {
    const rig = createGiraffeMesh(1.0);
    const gy = getArkGroundHeight(gx, gz);
    rig.group.position.set(gx, gy, gz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'giraffe',
      rig,
      originX: gx,
      originY: gy,
      originZ: gz,
      phase,
      radius: 1.15,
      speed: 0.36,
      collider: {
        x: gx,
        z: gz,
        radius: 0.72,
        minY: gy - 0.3,
        maxY: gy + 3.2,
        kind: 'animal',
      },
    });
  });

  // 3. Pair of Sculpted Golden Lions on the Ark Deck & Rainbow Sanctuary
  (
    [
      [-6.8, -12.5, 1.1],
      [6.4, -39.5, 3.2],
    ] as Array<[number, number, number]>
  ).forEach(([lx, lz, phase]) => {
    const rig = createLionMesh(1.02);
    const ly = getArkGroundHeight(lx, lz);
    rig.group.position.set(lx, ly, lz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'lion',
      rig,
      originX: lx,
      originY: ly,
      originZ: lz,
      phase,
      radius: 1.65,
      speed: 0.55,
      collider: {
        x: lx,
        z: lz,
        radius: 0.78,
        minY: ly - 0.25,
        maxY: ly + 1.4,
        kind: 'animal',
      },
    });
  });

  // 4. Sculpted Fluffy Lambs near Harbor & Ark Cabin Roof
  (
    [
      [-6.2, 41.5],
      [5.8, 41.0],
      [2.6, 2.0],
      [-2.8, -4.5],
    ] as Array<[number, number]>
  ).forEach(([sx, sz], idx) => {
    const rig = createLambMesh(1.04);
    const sy = getArkGroundHeight(sx, sz);
    rig.group.position.set(sx, sy, sz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'lamb',
      rig,
      originX: sx,
      originY: sy,
      originZ: sz,
      phase: idx * 1.6,
      radius: 1.3,
      speed: 0.75,
      collider: {
        x: sx,
        z: sz,
        radius: 0.58,
        minY: sy - 0.2,
        maxY: sy + 1.0,
        kind: 'animal',
      },
    });
  });

  // 5. Leaping Sculpted Dolphins in the Turquoise Ocean
  (
    [
      [-16.5, 16.0, 5.2, 0],
      [18.5, 18.0, 5.5, 2.1],
      [-18.0, -24.0, 6.0, 4.0],
    ] as Array<[number, number, number, number]>
  ).forEach(([dx, dz, rad, phase]) => {
    const rig = createDolphinMesh(1.22);
    rig.group.position.set(dx, 0.1, dz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'dolphin',
      rig,
      originX: dx,
      originY: 0.1,
      originZ: dz,
      phase,
      radius: rad,
      speed: 1.12,
    });
  });

  // 6. Gliding Sculpted Sea Turtles around the Coves & Rafts
  (
    [
      [-14.5, 26.0, 3.8, 0.5],
      [-23.0, -3.5, 4.2, 2.3],
      [15.5, -13.5, 4.0, 4.1],
    ] as Array<[number, number, number, number]>
  ).forEach(([tx, tz, rad, phase]) => {
    const rig = createSeaTurtleMesh(1.22);
    rig.group.position.set(tx, 0.18, tz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'turtle',
      rig,
      originX: tx,
      originY: 0.18,
      originZ: tz,
      phase,
      radius: rad,
      speed: 0.65,
    });
  });

  // 7. Friendly Sculpted Great Whale breaching peacefully near Jonás & East Lagoon
  const whaleRig = createWhaleMesh(1.25);
  whaleRig.group.position.set(27.0, 0.3, 14.0);
  worldGroup.add(whaleRig.group);
  creatures.push({
    kind: 'whale',
    rig: whaleRig,
    originX: 27.0,
    originY: 0.3,
    originZ: 14.0,
    phase: 0,
    radius: 7.5,
    speed: 0.42,
  });

  // 8. White Messenger Doves carrying green Olive Branches soaring above Noah's Ark & Rainbow
  (
    [
      [0, 15.5, 4.0, 10.5],
      [-28, 12.5, -16.0, 8.5],
      [0, 18.5, -45.0, 11.5],
      [22, 14.5, -10.0, 9.5],
    ] as Array<[number, number, number, number]>
  ).forEach(([dx, dy, dz, rad], idx) => {
    const rig = createDoveMesh(1.28, true);
    rig.group.position.set(dx, dy, dz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'dove',
      rig,
      originX: dx,
      originY: dy,
      originZ: dz,
      phase: idx * 1.65,
      radius: rad,
      speed: 0.72,
    });
  });

  return creatures;
}

export function buildArkWorld(
  starsDef: MagicStarDef[],
  maxAniso: number,
  gemsDef: SunGemDef[],
  bouncePadsDef: BouncyMushroomDef[],
  windRingsDef: WindRingDef[],
  npcsDef: NpcDef[],
): WorldBuildResult {
  const worldGroup = new THREE.Group();
  const staticColliders: SolidCollider[] = [];

  // 1. Archipelago Terrain Mesh (uses shared GameEngine turquoise ocean at y=0)
  const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, 140, 140);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const count = posAttr.count;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, getArkNaturalHeight(x, z));
  }
  terrainGeo.computeVertexNormals();
  const normAttr = terrainGeo.attributes.normal as THREE.BufferAttribute;

  const wetSandCol = new THREE.Color(0xcfa56b);
  const drySandCol = new THREE.Color(0xf0d69b);
  const lushGrassCol = new THREE.Color(0x3ba847);
  const cliffCol = new THREE.Color(0x787e85);
  const marbleCol = new THREE.Color(0xece6d5);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ny = normAttr.getY(i);

    if (y < 0.35) {
      tmpCol.copy(wetSandCol);
    } else if (y < 1.35) {
      tmpCol.copy(drySandCol);
    } else if (ny < 0.76) {
      tmpCol.copy(cliffCol);
    } else {
      tmpCol.copy(lushGrassCol);
    }

    if (z < -36 && Math.abs(x) < 16 && y > 3.5) {
      tmpCol.lerp(marbleCol, 0.8);
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const grassTex = createGrassTerrainTextures(maxAniso);
  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    applyNintendoRimLight(
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        map: grassTex.map,
        normalMap: grassTex.normalMap,
        normalScale: new THREE.Vector2(0.82, 0.82),
        roughnessMap: grassTex.roughnessMap,
        roughness: 0.86,
      }),
      { colorHex: 0xffeeb5, power: 3.4, strength: 0.16 },
    ),
  );
  terrainMesh.receiveShadow = true;
  worldGroup.add(terrainMesh);

  // 2. Materials for Noah's Ark, Rafts, Lighthouse & Sanctuary
  const woodTex = createWoodPlankTextures(maxAniso);
  const woodMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xc27b42,
      map: woodTex.map,
      normalMap: woodTex.normalMap,
      normalScale: new THREE.Vector2(0.95, 0.95),
      roughnessMap: woodTex.roughnessMap,
      roughness: 0.78,
    }),
    { colorHex: 0xffe4aa, power: 3.0, strength: 0.18 },
  );
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e1d,
    map: woodTex.map,
    normalMap: woodTex.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.84,
  });
  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0xdca05f,
    map: woodTex.map,
    normalMap: woodTex.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.76,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd24c,
    roughness: 0.22,
    metalness: 0.86,
    clearcoat: 0.65,
  });
  const stoneTex = createTempleStoneTextures(maxAniso);
  const alabasterMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee0,
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.85, 0.85),
      roughness: 0.68,
    }),
    { colorHex: 0xfff0c4, power: 2.8, strength: 0.22 },
  );
  const clothTex = createClothFabricTextures(maxAniso);
  const bannerMat = new THREE.MeshStandardMaterial({
    color: 0xfff5dc,
    map: clothTex.map,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });

  // 3. Build Colossal Walkable Noah's Ark + Ramps + Gangways
  const { lanterns, flags } = buildNoahsArk(
    worldGroup,
    staticColliders,
    woodMat,
    darkWoodMat,
    cabinMat,
    goldMat,
    bannerMat,
  );

  // 4. Pedro's Galilee Fishing Boat with Curved Wooden Hull & Triangular Lateen Sail
  const fishingBoat = new THREE.Group();
  fishingBoat.position.set(16.5, 0.25, 31.5);
  fishingBoat.rotation.y = -0.68;
  const fHull = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 0.72, 4.4, 12),
    woodMat,
  );
  fHull.rotation.x = Math.PI / 2;
  fHull.scale.set(1.0, 1.0, 0.48);
  fHull.castShadow = true;
  fishingBoat.add(fHull);
  const fGunwale = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.12, 8, 18),
    darkWoodMat,
  );
  fGunwale.rotation.x = Math.PI / 2;
  fGunwale.scale.set(1.0, 1.85, 1.0);
  fGunwale.position.y = 0.48;
  fishingBoat.add(fGunwale);
  const fMast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 3.8, 8),
    darkWoodMat,
  );
  fMast.position.y = 1.9;
  fishingBoat.add(fMast);
  const lateenShape = new THREE.Shape();
  lateenShape.moveTo(0, 0.5);
  lateenShape.lineTo(2.15, 0.65);
  lateenShape.lineTo(0.1, 3.45);
  lateenShape.closePath();
  const fSail = new THREE.Mesh(
    new THREE.ShapeGeometry(lateenShape),
    new THREE.MeshStandardMaterial({
      color: 0xf7e4ba,
      roughness: 0.78,
      side: THREE.DoubleSide,
    }),
  );
  fSail.position.set(0.04, 0.35, 0);
  fSail.rotation.y = 0.28;
  fishingBoat.add(fSail);
  const fNet = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0x169e94, roughness: 0.9 }),
  );
  fNet.scale.set(1.3, 0.55, 1.0);
  fNet.position.set(-0.35, 0.48, 0.85);
  fishingBoat.add(fNet);
  worldGroup.add(fishingBoat);

  // 5. Floating Timber Rafts leading to West Lighthouse Island
  const raftMeshes: THREE.Group[] = [];
  for (const r of ARK_RAFT_PILLARS) {
    const raft = new THREE.Group();
    raft.position.set(r.x, r.topY, r.z);
    for (let k = -2; k <= 2; k++) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, r.radius * 1.9, 10),
        k % 2 === 0 ? woodMat : darkWoodMat,
      );
      log.rotation.x = Math.PI / 2;
      log.position.set(k * 0.56, -0.26, 0);
      log.castShadow = true;
      log.receiveShadow = true;
      raft.add(log);
    }
    // Support submerged mooring pillar
    const pile = new THREE.Mesh(
      new THREE.CylinderGeometry(r.radius * 0.65, r.radius * 0.85, r.topY + 3.2, 12),
      darkWoodMat,
    );
    pile.position.y = -(r.topY + 3.2) * 0.5 - 0.25;
    raft.add(pile);

    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 1.2, 6),
      darkWoodMat,
    );
    post.position.set(r.radius * 0.68, 0.55, 0);
    raft.add(post);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe27a }),
    );
    orb.position.set(r.radius * 0.68, 1.2, 0);
    raft.add(orb);

    worldGroup.add(raft);
    raftMeshes.push(raft);
  }

  // 6. West Sea-Stack Lighthouse Tower (around (-38, 4.6, -21))
  const lhX = -38.5;
  const lhZ = -21.5;
  const lhY = getArkNaturalHeight(lhX, lhZ);
  const lighthouse = new THREE.Group();
  lighthouse.position.set(lhX, lhY - 0.1, lhZ);
  const lhRedMat = new THREE.MeshStandardMaterial({ color: 0xd93829, roughness: 0.58 });
  const lhWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.55 });
  for (let s = 0; s < 5; s++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35 - s * 0.14, 1.5 - s * 0.14, 1.75, 16),
      s % 2 === 0 ? lhWhiteMat : lhRedMat,
    );
    seg.position.y = 0.85 + s * 1.72;
    seg.castShadow = true;
    lighthouse.add(seg);
  }
  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.75, 1.25, 12),
    new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffc83d,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    }),
  );
  lanternGlass.position.y = 9.9;
  lighthouse.add(lanternGlass);
  const lhDome = new THREE.Mesh(new THREE.ConeGeometry(1.02, 1.2, 14), lhRedMat);
  lhDome.position.y = 11.1;
  lighthouse.add(lhDome);

  const lighthouseBeam = new THREE.Mesh(
    new THREE.ConeGeometry(2.6, 16, 14, 1, true),
    createGodRayMaterial(0xffe994, 0.22),
  );
  lighthouseBeam.rotation.z = Math.PI / 2;
  lighthouseBeam.position.set(8.0, 9.9, 0);
  const beamPivot = new THREE.Group();
  beamPivot.add(lighthouseBeam);
  lighthouse.add(beamPivot);
  worldGroup.add(lighthouse);
  staticColliders.push({
    x: lhX,
    z: lhZ,
    radius: 1.75,
    minY: lhY - 0.3,
    maxY: lhY + 12.0,
    kind: 'structure',
  });

  // 7. Coastal Palm Trees on South Harbor, West Island & East Beach
  const palmBarkTex = createPalmBarkTextures(maxAniso);
  const palmTrunkMat = new THREE.MeshStandardMaterial({
    color: 0xd6bfa2,
    map: palmBarkTex.map,
    normalMap: palmBarkTex.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.88,
  });
  const leafFrondTex = createLeafFrondTextures(maxAniso);
  const palmFrondMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xb9f0aa,
      map: leafFrondTex.map,
      normalMap: leafFrondTex.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.6,
      side: THREE.DoubleSide,
    }),
    { colorHex: 0xffe885, power: 2.6, strength: 0.26 },
  );
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(1.2, 0.38, 2.7, -0.45);
  frondShape.quadraticCurveTo(1.4, -0.02, 0, -0.08);
  frondShape.closePath();
  const frondGeo = new THREE.ExtrudeGeometry(frondShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 1,
  });
  frondGeo.translate(0, 0, -0.14);

  const palmCrowns: THREE.Group[] = [];
  (
    [
      [-12.5, 44.5, 1.15],
      [11.5, 45.5, 1.2],
      [-14.0, 35.0, 1.05],
      [13.5, 38.0, 1.1],
      [-31.5, -19.5, 1.12],
      [-38.5, -12.0, 1.06],
      [27.5, -9.5, 1.16],
      [20.5, 2.5, 1.08],
      [38.5, -26.0, 1.1],
      [-13.5, -49.0, 1.15],
      [13.5, -49.0, 1.15],
    ] as Array<[number, number, number]>
  ).forEach(([px, pz, scale], idx) => {
    const gy = getArkNaturalHeight(px, pz);
    if (gy < 1.0) return;
    const tree = new THREE.Group();
    tree.position.set(px, gy - 0.15, pz);
    tree.scale.setScalar(scale);
    const leanYaw = seededRand(idx * 3.7 + 2) * Math.PI * 2;
    const dx = Math.cos(leanYaw);
    const dz = Math.sin(leanYaw);
    let curY = 0;
    let curOff = 0;
    for (let i = 0; i < 5; i++) {
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19 - i * 0.022, 0.22 - i * 0.022, 1.02, 8),
        palmTrunkMat,
      );
      curOff += 0.11 * (i * 0.45);
      seg.position.set(dx * curOff, curY + 0.5, dz * curOff);
      seg.rotation.z = -dx * 0.055 * i;
      seg.rotation.x = dz * 0.055 * i;
      seg.castShadow = true;
      curY += 0.96;
      tree.add(seg);
    }
    const crown = new THREE.Group();
    crown.position.set(dx * curOff, curY, dz * curOff);
    for (let f = 0; f < 7; f++) {
      const p = new THREE.Group();
      p.rotation.y = (f / 7) * Math.PI * 2;
      const blade = new THREE.Mesh(frondGeo, palmFrondMat);
      blade.rotation.z = 0.22 + (f % 2) * 0.14;
      blade.castShadow = true;
      p.add(blade);
      crown.add(p);
    }
    tree.add(crown);
    palmCrowns.push(crown);
    worldGroup.add(tree);
    staticColliders.push({
      x: px,
      z: pz,
      radius: 0.36 * scale,
      minY: gy - 0.4,
      maxY: gy + 4.8 * scale,
      kind: 'tree',
    });
  });

  // 8. North Rainbow Sanctuary & Golden Portal
  const { portalMaterial, portalCore, portalLight, rainbowGroup } =
    buildRainbowSanctuary(worldGroup, staticColliders, alabasterMat, goldMat);

  // Gentle volumetric sunbeams framing Noah's Ark & Rainbow Sanctuary without washing out the rainbow
  const sunBeamMat = createGodRayMaterial(0xfff0b8, 0.08);
  for (const [bx, by, bz, tr, br, bh] of [
    [-11, 20.0, 2.0, 2.8, 7.2, 24],
    [11, 20.0, -48.0, 3.0, 7.5, 24],
  ] as Array<[number, number, number, number, number, number]>) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(tr, br, bh, 18, 1, true),
      sunBeamMat,
    );
    beam.position.set(bx, by, bz);
    beam.rotation.z = 0.12;
    worldGroup.add(beam);
  }

  // 9. Animated Water-Spout Geyser Bounce Pads
  const mushroomVisuals: MushroomVisual[] = bouncePadsDef.map((m) => {
    const group = new THREE.Group();
    group.position.set(m.x, m.y, m.z);

    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(m.radius * 0.85, 0.16, 8, 20),
      new THREE.MeshStandardMaterial({
        color: 0xe6fbff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.45,
        roughness: 0.3,
      }),
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.12;
    group.add(baseRing);

    const capGroup = new THREE.Group();
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(m.radius * 0.72, m.radius * 0.48, 2.2, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: m.capColor,
        transparent: true,
        opacity: 0.52,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    spout.position.y = 1.1;
    capGroup.add(spout);

    const foamTop = new THREE.Mesh(
      new THREE.SphereGeometry(m.radius * 0.68, 12, 10),
      new THREE.MeshStandardMaterial({
        color: 0xf0fcff,
        emissive: 0x67e8f9,
        emissiveIntensity: 0.5,
        roughness: 0.25,
      }),
    );
    foamTop.scale.set(1.0, 0.38, 1.0);
    foamTop.position.y = 2.15;
    capGroup.add(foamTop);

    group.add(capGroup);
    worldGroup.add(group);
    return { id: m.id, group, capGroup, baseY: m.y, bounceAnim: 0 };
  });

  // 10. Ambient Sea-Spray & Sunlit Motes, Stars, Chests, Wind Rings, NPCs & Sculpted Animals
  const motes = createAmbientMotesPool({
    count: 165,
    boundsX: [-56, 56],
    boundsY: [1.5, 24.0],
    boundsZ: [-64, 54],
    primaryHex: 0xfff4c2,
    secondaryHex: 0x7ce8ff,
    size: 0.32,
    opacity: 0.68,
    speed: 0.85,
  });
  worldGroup.add(motes.points);

  const starVisuals = createStarVisuals(worldGroup, starsDef);
  const chestVisuals = gemsDef.map((g) => {
    const cv = createBiblicalTreasureChest(g, cabinMat);
    worldGroup.add(cv.group);
    staticColliders.push({
      x: g.x,
      z: g.z,
      radius: 0.65,
      minY: g.y - 0.9,
      maxY: g.y + 0.5,
      kind: 'structure',
    });
    return cv;
  });
  const windRingVisuals = createWindRingVisuals(
    worldGroup,
    windRingsDef,
    0x3be8ff,
    0xffd54f,
  );
  const npcVisuals = npcsDef.map((n) => {
    const nv = createFriendlyNpcMesh(n);
    worldGroup.add(nv.group);
    staticColliders.push({
      x: n.x,
      z: n.z,
      radius: 0.6,
      minY: n.y - 0.2,
      maxY: n.y + 1.75,
      kind: 'npc',
    });
    return nv;
  });

  const creatures = buildArkCreatures(worldGroup);
  const dynamicColliders: SolidCollider[] = creatures
    .map((c) => c.collider)
    .filter((col): col is SolidCollider => Boolean(col));

  const sparkles = createSparklePool(280);
  worldGroup.add(sparkles.points);

  function update(t: number, dt: number, portalAwakened: boolean): void {
    sunBeamMat.uniforms.uTime.value = t;
    motes.update(t, dt);

    beamPivot.rotation.y = t * 0.55;
    fishingBoat.position.y = 0.25 + Math.sin(t * 1.45) * 0.16;
    fishingBoat.rotation.z = Math.sin(t * 1.15) * 0.06;

    for (let i = 0; i < raftMeshes.length; i++) {
      raftMeshes[i].position.y =
        ARK_RAFT_PILLARS[i].topY + Math.sin(t * 1.6 + i * 1.1) * 0.08;
    }

    for (let i = 0; i < palmCrowns.length; i++) {
      palmCrowns[i].rotation.z = Math.sin(t * 1.3 + i) * 0.05;
    }

    for (let i = 0; i < flags.length; i++) {
      flags[i].rotation.y = Math.sin(t * 2.2 + i) * 0.16;
    }

    for (let i = 0; i < lanterns.length; i++) {
      lanterns[i].scale.setScalar(0.94 + Math.sin(t * 5.0 + i) * 0.08);
    }

    rainbowGroup.scale.setScalar(1.0 + Math.sin(t * 0.9) * 0.012);

    for (const mv of mushroomVisuals) {
      mv.capGroup.rotation.y += dt * 3.8;
      if (mv.bounceAnim > 0) {
        mv.bounceAnim = Math.max(0, mv.bounceAnim - dt * 3.5);
        const s = 1 + Math.sin(mv.bounceAnim * Math.PI * 3) * 0.28 * mv.bounceAnim;
        mv.capGroup.scale.set(s, 1.35, s);
      } else {
        mv.capGroup.scale.set(1, 0.95 + Math.sin(t * 4.5 + mv.baseY) * 0.1, 1);
      }
    }

    for (const c of creatures) {
      const aTime = t * c.speed + c.phase;
      if (c.kind === 'elephant' || c.kind === 'lion' || c.kind === 'giraffe' || c.kind === 'lamb') {
        const cx = c.originX + Math.cos(aTime) * c.radius;
        const cz = c.originZ + Math.sin(aTime) * c.radius;
        const cy = getArkGroundHeight(cx, cz);
        const hop = c.kind === 'lamb' ? Math.abs(Math.sin(aTime * 3.0)) * 0.07 : 0;
        c.rig.group.position.set(cx, cy + hop, cz);
        c.rig.group.rotation.y = -aTime;
        animateAnimalRig(
          c.rig,
          t,
          c.phase,
          c.kind === 'elephant' ? 0.65 : c.kind === 'giraffe' ? 0.72 : 0.95,
        );
        if (c.collider) {
          c.collider.x = cx;
          c.collider.z = cz;
          c.collider.minY = cy - 0.3;
          c.collider.maxY =
            cy + (c.kind === 'giraffe' ? 3.2 : c.kind === 'elephant' ? 2.3 : 1.4);
        }
      } else if (c.kind === 'dolphin') {
        const dx = c.originX + Math.cos(aTime) * c.radius;
        const dz = c.originZ + Math.sin(aTime) * c.radius;
        const jumpArc = Math.sin(aTime * 2.0);
        c.rig.group.position.set(dx, -0.15 + Math.max(-0.55, jumpArc * 1.45), dz);
        c.rig.group.rotation.y = -aTime;
        c.rig.group.rotation.x = -Math.cos(aTime * 2.0) * 0.5;
        animateAnimalRig(c.rig, t, c.phase, 1.35);
      } else if (c.kind === 'turtle') {
        const tx = c.originX + Math.cos(aTime) * c.radius;
        const tz = c.originZ + Math.sin(aTime) * c.radius;
        c.rig.group.position.set(tx, c.originY + Math.sin(aTime * 2.0) * 0.14, tz);
        c.rig.group.rotation.y = -aTime;
        animateAnimalRig(c.rig, t, c.phase, 0.9);
      } else if (c.kind === 'whale') {
        const wx = c.originX + Math.cos(aTime) * c.radius;
        const wz = c.originZ + Math.sin(aTime) * c.radius;
        const breach = Math.sin(aTime * 1.6);
        c.rig.group.position.set(wx, 0.05 + breach * 0.75, wz);
        c.rig.group.rotation.y = -aTime;
        c.rig.group.rotation.x = -Math.cos(aTime * 1.6) * 0.18;
        animateAnimalRig(c.rig, t, c.phase, 0.85);
      } else if (c.kind === 'dove') {
        c.rig.group.position.set(
          c.originX + Math.cos(aTime) * c.radius,
          c.originY + Math.sin(aTime * 2.0) * 0.75,
          c.originZ + Math.sin(aTime) * c.radius,
        );
        c.rig.group.rotation.y = -aTime;
        animateAnimalRig(c.rig, t, c.phase, 1.15);
      }
    }

    animateSharedWorldEntities(
      t,
      dt,
      starVisuals,
      chestVisuals,
      windRingVisuals,
      npcVisuals,
      portalMaterial,
      portalCore,
      portalLight,
      portalAwakened,
    );
    sparkles.update(dt);
  }

  return {
    worldGroup,
    portalMaterial,
    portalCore,
    portalLight,
    starVisuals,
    chestVisuals,
    mushroomVisuals,
    windRingVisuals,
    npcVisuals,
    sparkles,
    staticColliders,
    dynamicColliders,
    update,
  };
}
