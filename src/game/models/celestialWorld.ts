import * as THREE from 'three';
import {
  CELESTIAL_BRIDGE_BOUNDS,
  CELESTIAL_CLOUD_STONES,
  CELESTIAL_PORTAL_POS,
  TERRAIN_SIZE,
  getCelestialGroundHeight,
  getCelestialNaturalHeight,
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
  createStylizedWaterMaterial,
  createWaterfallMaterial,
} from '../shaders';
import {
  createGrassTerrainTextures,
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
  createDoveMesh,
  createEagleMesh,
  createGoldenDeerMesh,
  createLambMesh,
  createLionMesh,
  type AnimalRig,
} from './animals';

interface CelestialCreature {
  kind: 'lion' | 'lamb' | 'deer' | 'eagle' | 'dove';
  rig: AnimalRig;
  originX: number;
  originY: number;
  originZ: number;
  phase: number;
  radius: number;
  speed: number;
  collider?: SolidCollider;
}

function buildFluffyCloudSea(worldGroup: THREE.Group): THREE.Group[] {
  const cloudClusters: THREE.Group[] = [];
  const cloudMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xf7f2ea,
      roughness: 0.92,
      metalness: 0.0,
    }),
    { colorHex: 0xffe4a8, power: 2.4, strength: 0.34 },
  );
  const warmCloudMat = new THREE.MeshStandardMaterial({
    color: 0xf2e3cc,
    roughness: 0.94,
  });

  // Soft sunlit sky-floor cloud veil far below so floating islands never look over empty void
  const seaPlane = new THREE.Mesh(
    new THREE.CircleGeometry(210, 48),
    new THREE.MeshBasicMaterial({
      color: 0xdcebf7,
      transparent: true,
      opacity: 0.9,
    }),
  );
  seaPlane.rotation.x = -Math.PI / 2;
  seaPlane.position.y = -8.5;
  worldGroup.add(seaPlane);

  // Sculpted volumetric puff clouds drifting gently beneath the islands
  for (let i = 0; i < 62; i++) {
    const a = seededRand(i * 4.3 + 1) * Math.PI * 2;
    const r = 6 + seededRand(i * 6.7 + 3) * 112;
    const cx = Math.cos(a) * r;
    const cz = Math.sin(a) * r;
    const cy = -4.2 - seededRand(i * 2.9 + 7) * 3.4;

    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);
    const puffCount = 3 + Math.floor(seededRand(i * 5.1) * 3);
    for (let p = 0; p < puffCount; p++) {
      const rad = 3.2 + seededRand(i * 11 + p * 3.7) * 3.8;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(rad, 10, 8),
        p === 0 ? warmCloudMat : cloudMat,
      );
      puff.scale.set(1.45, 0.52, 1.3);
      puff.position.set(
        (seededRand(i * 17 + p) - 0.5) * 6.5,
        (seededRand(i * 23 + p) - 0.5) * 1.1,
        (seededRand(i * 29 + p) - 0.5) * 6.5,
      );
      cluster.add(puff);
    }
    worldGroup.add(cluster);
    cloudClusters.push(cluster);
  }

  return cloudClusters;
}

function buildTreeOfLife(
  worldGroup: THREE.Group,
  staticColliders: SolidCollider[],
  goldMat: THREE.MeshPhysicalMaterial,
): THREE.Mesh[] {
  const tx = -38.8;
  const tz = -20.5;
  const ty = getCelestialNaturalHeight(tx, tz);
  const tree = new THREE.Group();
  tree.position.set(tx, ty - 0.15, tz);

  const barkMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xc28a46,
      roughness: 0.64,
      metalness: 0.18,
    }),
    { colorHex: 0xffe896, power: 2.5, strength: 0.35 },
  );
  const canopyMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0x2eb872,
      emissive: 0x105c38,
      emissiveIntensity: 0.25,
      roughness: 0.54,
    }),
    { colorHex: 0xffef9e, power: 2.2, strength: 0.42 },
  );
  const brightLeafMat = new THREE.MeshStandardMaterial({
    color: 0x62de8e,
    emissive: 0x1a7042,
    emissiveIntensity: 0.28,
    roughness: 0.5,
  });

  // Sculpted twisted trunk & roots
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.65, 6.2, 12),
    barkMat,
  );
  trunk.position.y = 3.1;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let r = 0; r < 5; r++) {
    const ra = (r / 5) * Math.PI * 2;
    const root = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.52, 2.4, 8),
      barkMat,
    );
    root.position.set(Math.cos(ra) * 1.45, 0.55, Math.sin(ra) * 1.45);
    root.rotation.z = -Math.cos(ra) * 0.72;
    root.rotation.x = Math.sin(ra) * 0.72;
    tree.add(root);
  }

  // Sweeping boughs & lush luminous emerald crown
  const puffSpecs: Array<[number, number, number, number, boolean]> = [
    [0, 8.2, 0, 3.6, false],
    [-2.7, 7.2, 1.4, 2.5, true],
    [2.8, 7.1, 1.2, 2.55, false],
    [-1.8, 7.4, -2.4, 2.45, false],
    [2.1, 7.6, -2.1, 2.35, true],
    [0, 9.8, 0, 2.5, true],
  ];
  for (const [px, py, pz, pr, bright] of puffSpecs) {
    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry(pr, 2),
      bright ? brightLeafMat : canopyMat,
    );
    puff.position.set(px, py, pz);
    puff.scale.set(1.15, 0.82, 1.15);
    puff.castShadow = true;
    tree.add(puff);
  }

  // Twelve glowing golden fruits of the Tree of Life (Revelation 22:2)
  const fruits: THREE.Mesh[] = [];
  for (let f = 0; f < 12; f++) {
    const fa = (f / 12) * Math.PI * 2;
    const fr = 2.4 + (f % 3) * 0.9;
    const fy = 5.4 + (f % 2) * 1.25;
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), goldMat);
    fruit.position.set(Math.cos(fa) * fr, fy, Math.sin(fa) * fr);
    tree.add(fruit);
    fruits.push(fruit);
  }

  const treeGlow = new THREE.PointLight(0xffe07a, 5.5, 22, 1.4);
  treeGlow.position.set(0, 6.2, 0);
  tree.add(treeGlow);

  worldGroup.add(tree);
  staticColliders.push({
    x: tx,
    z: tz,
    radius: 1.75,
    minY: ty - 0.4,
    maxY: ty + 8.5,
    kind: 'tree',
  });

  return fruits;
}

function buildNewJerusalemSanctuary(
  worldGroup: THREE.Group,
  staticColliders: SolidCollider[],
  marbleMat: THREE.MeshStandardMaterial,
  goldMat: THREE.MeshPhysicalMaterial,
): {
  portalMaterial: THREE.ShaderMaterial;
  portalCore: THREE.Mesh;
  portalLight: THREE.PointLight;
  pearls: THREE.Mesh[];
} {
  const cityGroup = new THREE.Group();
  cityGroup.position.set(CELESTIAL_PORTAL_POS.x, 12.8, CELESTIAL_PORTAL_POS.z);
  const pearls: THREE.Mesh[] = [];

  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffaf2,
    emissive: 0xffe4b8,
    emissiveIntensity: 0.22,
    roughness: 0.12,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(20.0, 2.6, 12.0),
    marbleMat,
  );
  plinth.position.set(0, -0.4, -1.0);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  cityGroup.add(plinth);

  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(20.3, 0.28, 12.3),
    goldMat,
  );
  goldTrim.position.set(0, 0.85, -1.0);
  cityGroup.add(goldTrim);

  // Pearl-and-Gold Columns framing the Gates of the Golden City
  for (const sx of [-6.8, -3.2, 3.2, 6.8]) {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.68, 6.8, 16),
      marbleMat,
    );
    col.position.set(sx, 4.2, 1.0);
    col.castShadow = true;
    cityGroup.add(col);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 8, 18), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx, 7.6, 1.0);
    cityGroup.add(ring);

    const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 14), pearlMat);
    pearl.position.set(sx, 8.35, 1.0);
    cityGroup.add(pearl);
    pearls.push(pearl);

    staticColliders.push({
      x: CELESTIAL_PORTAL_POS.x + sx,
      z: CELESTIAL_PORTAL_POS.z + 1.0,
      radius: 0.78,
      minY: 12.2,
      maxY: 21.5,
      kind: 'structure',
    });
  }

  // Grand Golden Arch Crown above the Final Portal
  const crownArch = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.45, 12, 32, Math.PI),
    goldMat,
  );
  crownArch.position.set(0, 6.4, 1.0);
  cityGroup.add(crownArch);

  const centerPearl = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 18, 16),
    pearlMat,
  );
  centerPearl.position.set(0, 11.1, 1.0);
  cityGroup.add(centerPearl);
  pearls.push(centerPearl);

  // Flanking Golden City Spires
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.35, 9.5, 12),
      marbleMat,
    );
    tower.position.set(side * 9.5, 4.8, -3.5);
    tower.castShadow = true;
    cityGroup.add(tower);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.12, 14, 12), goldMat);
    dome.position.set(side * 9.5, 9.8, -3.5);
    cityGroup.add(dome);
  }

  const portalMaterial = createPortalMaterial();
  const portalPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(4.0, 5.0),
    portalMaterial,
  );
  portalPlane.position.set(0, 3.6, 1.15);
  cityGroup.add(portalPlane);

  const portalCore = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 4.0),
    new THREE.MeshBasicMaterial({
      color: 0xffe27a,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    }),
  );
  portalCore.position.set(0, 3.6, 0.95);
  cityGroup.add(portalCore);

  const portalLight = new THREE.PointLight(0xffcb4d, 9.0, 38, 1.35);
  portalLight.position.set(0, 4.2, 3.0);
  cityGroup.add(portalLight);

  worldGroup.add(cityGroup);
  return { portalMaterial, portalCore, portalLight, pearls };
}

function buildCelestialCreatures(worldGroup: THREE.Group): CelestialCreature[] {
  const creatures: CelestialCreature[] = [];

  // 1. Peaceful Golden Lions resting & strolling beside Lambs (Isaiah 11:6)
  (
    [
      [7.4, 38.5, 0.3],
      [6.2, -3.5, 2.1],
      [-5.5, -39.5, 4.0],
    ] as Array<[number, number, number]>
  ).forEach(([lx, lz, phase]) => {
    const rig = createLionMesh(1.04);
    const ly = getCelestialGroundHeight(lx, lz);
    rig.group.position.set(lx, ly, lz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'lion',
      rig,
      originX: lx,
      originY: ly,
      originZ: lz,
      phase,
      radius: 1.85,
      speed: 0.48,
      collider: {
        x: lx,
        z: lz,
        radius: 0.78,
        minY: ly - 0.25,
        maxY: ly + 1.45,
        kind: 'animal',
      },
    });
  });

  // 2. Fluffy White Lambs grazing peacefully alongside the Lions
  (
    [
      [5.2, 41.0],
      [-6.5, 42.5],
      [3.8, -5.8],
      [-5.2, 3.5],
      [5.8, -40.5],
    ] as Array<[number, number]>
  ).forEach(([sx, sz], idx) => {
    const rig = createLambMesh(1.06);
    const sy = getCelestialGroundHeight(sx, sz);
    rig.group.position.set(sx, sy, sz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'lamb',
      rig,
      originX: sx,
      originY: sy,
      originZ: sz,
      phase: idx * 1.45,
      radius: 1.45,
      speed: 0.78,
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

  // 3. Majestic Golden Antlered Deer near the Garden of Peace & Tree of Life
  (
    [
      [-31.0, -12.5, 0.4],
      [-36.5, -13.0, 2.6],
      [21.5, -7.2, 1.5],
      [8.5, 1.5, 3.8],
    ] as Array<[number, number, number]>
  ).forEach(([dx, dz, phase]) => {
    const rig = createGoldenDeerMesh(1.06);
    const dy = getCelestialGroundHeight(dx, dz);
    rig.group.position.set(dx, dy, dz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'deer',
      rig,
      originX: dx,
      originY: dy,
      originZ: dz,
      phase,
      radius: 1.9,
      speed: 0.62,
      collider: {
        x: dx,
        z: dz,
        radius: 0.68,
        minY: dy - 0.25,
        maxY: dy + 1.85,
        kind: 'animal',
      },
    });
  });

  // 4. Soaring Golden Eagles above the Viaduct & Golden City (Isaiah 40:31)
  (
    [
      [0, 19.0, 10.0, 12.0],
      [30, 21.0, -20.0, 10.0],
      [0, 23.0, -48.0, 13.0],
    ] as Array<[number, number, number, number]>
  ).forEach(([ex, ey, ez, rad], idx) => {
    const rig = createEagleMesh(1.24);
    rig.group.position.set(ex, ey, ez);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'eagle',
      rig,
      originX: ex,
      originY: ey,
      originZ: ez,
      phase: idx * 2.1,
      radius: rad,
      speed: 0.6,
    });
  });

  // 5. White Peace Doves circling the Tree of Life & Cloud Islands
  (
    [
      [-35, 14.5, -16, 8.5],
      [0, 13.5, -2, 9.5],
      [20, 15.0, -4, 8.0],
      [0, 17.5, -36, 10.0],
    ] as Array<[number, number, number, number]>
  ).forEach(([dx, dy, dz, rad], idx) => {
    const rig = createDoveMesh(1.26, idx % 2 === 0);
    rig.group.position.set(dx, dy, dz);
    worldGroup.add(rig.group);
    creatures.push({
      kind: 'dove',
      rig,
      originX: dx,
      originY: dy,
      originZ: dz,
      phase: idx * 1.55,
      radius: rad,
      speed: 0.78,
    });
  });

  return creatures;
}

export function buildCelestialWorld(
  starsDef: MagicStarDef[],
  maxAniso: number,
  gemsDef: SunGemDef[],
  bouncePadsDef: BouncyMushroomDef[],
  windRingsDef: WindRingDef[],
  npcsDef: NpcDef[],
): WorldBuildResult {
  const worldGroup = new THREE.Group();
  const staticColliders: SolidCollider[] = [];

  // 1. Floating Sky-Islands Terrain Mesh (sinks steeply into the fluffy cloud sea between islands)
  const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, 144, 144);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const count = posAttr.count;
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const h = getCelestialNaturalHeight(x, z);
    posAttr.setY(i, h < -3.2 ? -10.5 : h);
  }
  terrainGeo.computeVertexNormals();
  const normAttr = terrainGeo.attributes.normal as THREE.BufferAttribute;

  const emeraldGardenCol = new THREE.Color(0x47bd67);
  const brightMeadowCol = new THREE.Color(0x7be077);
  const alabasterCliffCol = new THREE.Color(0xd9d2c5);
  const marblePathCol = new THREE.Color(0xf5efe0);
  const goldPathCol = new THREE.Color(0xf2d488);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const ny = normAttr.getY(i);

    if (ny < 0.78 || y < 2.2) {
      tmpCol.copy(alabasterCliffCol);
    } else {
      const m = 0.5 + 0.5 * Math.sin(x * 0.1 + z * 0.08);
      tmpCol.copy(emeraldGardenCol).lerp(brightMeadowCol, m * 0.55);
    }

    if (z < -36 && Math.abs(x) < 16 && y > 4.2) {
      tmpCol.lerp(marblePathCol, 0.85);
      if (Math.abs(x) < 3.5) {
        tmpCol.lerp(goldPathCol, 0.55);
      }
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
        normalScale: new THREE.Vector2(0.72, 0.72),
        roughness: 0.82,
      }),
      { colorHex: 0xffe8a3, power: 3.0, strength: 0.2 },
    ),
  );
  terrainMesh.receiveShadow = true;
  worldGroup.add(terrainMesh);

  // 2. Vast Luminous Sea of Fluffy Clouds beneath the Floating Sky-Islands
  const cloudClusters = buildFluffyCloudSea(worldGroup);

  // 3. Shared Marble, Gold & Wood Materials
  const stoneTex = createTempleStoneTextures(maxAniso);
  const marbleMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: 0xf7f2e8,
      map: stoneTex.map,
      normalMap: stoneTex.normalMap,
      normalScale: new THREE.Vector2(0.75, 0.75),
      roughness: 0.58,
    }),
    { colorHex: 0xffeec2, power: 2.8, strength: 0.24 },
  );
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd147,
    roughness: 0.2,
    metalness: 0.88,
    clearcoat: 0.72,
  });
  const woodTex = createWoodPlankTextures(maxAniso);
  const chestWoodMat = new THREE.MeshStandardMaterial({
    color: 0xe6be78,
    map: woodTex.map,
    normalMap: woodTex.normalMap,
    roughness: 0.65,
  });

  // 4. Grand Marble Sky-Viaduct Bridge (CELESTIAL_BRIDGE_BOUNDS)
  const segs = 36;
  const spanLen = CELESTIAL_BRIDGE_BOUNDS.maxZ - CELESTIAL_BRIDGE_BOUNDS.minZ;
  const segLen = spanLen / segs + 0.14;
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs;
    const bz = THREE.MathUtils.lerp(
      CELESTIAL_BRIDGE_BOUNDS.minZ,
      CELESTIAL_BRIDGE_BOUNDS.maxZ,
      t,
    );
    const by =
      CELESTIAL_BRIDGE_BOUNDS.baseY +
      Math.sin(t * Math.PI) * CELESTIAL_BRIDGE_BOUNDS.archHeight;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(10.4, 0.42, segLen),
      marbleMat,
    );
    slab.position.set(0, by - 0.21, bz);
    slab.castShadow = true;
    slab.receiveShadow = true;
    worldGroup.add(slab);

    // Central golden celestial runner strip
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.44, segLen),
      goldMat,
    );
    runner.position.set(0, by - 0.2, bz);
    worldGroup.add(runner);

    // Ornate balustrades + golden lantern finials every 4th segment (skipping Central Plaza intersections)
    if (i % 4 === 0 && (bz < -14 || bz > 10)) {
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.22, 1.35, 10),
          marbleMat,
        );
        post.position.set(side * 4.9, by + 0.65, bz);
        worldGroup.add(post);
        const finial = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 10, 10),
          new THREE.MeshStandardMaterial({
            color: 0xfff3b0,
            emissive: 0xffc83d,
            emissiveIntensity: 0.75,
            roughness: 0.2,
          }),
        );
        finial.position.set(side * 4.9, by + 1.45, bz);
        worldGroup.add(finial);
      }
      // Viaduct arch support column descending into the cloud sea
      const pier = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.82, 11.0, 10),
        marbleMat,
      );
      pier.position.set(0, by - 5.7, bz);
      worldGroup.add(pier);
    }
  }

  // East Marble Causeway linking Central Plaza to East Lower Terrace (x 10..16.5, z -5.2..-1.2)
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const ex = THREE.MathUtils.lerp(10.0, 16.5, t);
    const ey = THREE.MathUtils.lerp(5.8, 5.2, t);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.44, 4.0), marbleMat);
    slab.position.set(ex, ey - 0.22, -3.2);
    slab.castShadow = true;
    slab.receiveShadow = true;
    worldGroup.add(slab);
    if (i % 4 === 0) {
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.16, 1.05, 8),
          marbleMat,
        );
        post.position.set(ex, ey + 0.5, -3.2 + side * 1.82);
        worldGroup.add(post);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), goldMat);
        cap.position.set(ex, ey + 1.08, -3.2 + side * 1.82);
        worldGroup.add(cap);
      }
    }
  }
  const causewayArch = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.42, 8, 20, Math.PI),
    marbleMat,
  );
  causewayArch.position.set(13.25, 2.2, -3.2);
  worldGroup.add(causewayArch);

  // 5. Shimmering Crystal River of Life & Cascading Celestial Waterfalls
  const crystalWaterMat = createStylizedWaterMaterial({
    deepColorHex: 0x26a8d6,
    shallowColorHex: 0x8ef7ff,
    causticColorHex: 0xfff8d2,
    foamColorHex: 0xffffff,
    opacity: 0.88,
    flowSpeed: 0.85,
    emissiveBoost: 0.34,
  });
  const crystalPool = new THREE.Mesh(
    new THREE.RingGeometry(6.8, 10.6, 36),
    crystalWaterMat,
  );
  crystalPool.rotation.x = -Math.PI / 2;
  crystalPool.position.set(0, 5.88, -2.0);
  worldGroup.add(crystalPool);

  const waterfallMat = createWaterfallMaterial();
  for (const [wx, wy, wz, ry] of [
    [-11.2, 0.8, 6.2, -0.6],
    [11.2, 0.8, -10.0, 2.5],
    [-25.5, 1.5, -21.0, -0.4],
  ] as Array<[number, number, number, number]>) {
    const wf = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 11.5), waterfallMat);
    wf.position.set(wx, wy, wz);
    wf.rotation.y = ry;
    worldGroup.add(wf);
  }

  // 6. Floating Marble Cloud-Stones leading to the West Tree of Life Island
  const cloudStoneMeshes: THREE.Group[] = [];
  const cloudPillowMat = new THREE.MeshStandardMaterial({
    color: 0xfbf7f0,
    roughness: 0.9,
  });
  for (const s of CELESTIAL_CLOUD_STONES) {
    const stone = new THREE.Group();
    stone.position.set(s.x, s.topY, s.z);

    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(s.radius, s.radius * 0.82, 0.45, 18),
      marbleMat,
    );
    disc.position.y = -0.22;
    disc.castShadow = true;
    disc.receiveShadow = true;
    stone.add(disc);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(s.radius * 0.98, 0.08, 8, 22),
      goldMat,
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.04;
    stone.add(rim);

    // Soft floating cloud pillow underneath each stepping stone
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2;
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(s.radius * 0.56, 10, 8),
        cloudPillowMat,
      );
      puff.scale.set(1.2, 0.55, 1.2);
      puff.position.set(
        Math.cos(ca) * s.radius * 0.45,
        -0.78,
        Math.sin(ca) * s.radius * 0.45,
      );
      stone.add(puff);
    }

    worldGroup.add(stone);
    cloudStoneMeshes.push(stone);
  }

  // 7. Towering Luminous Tree of Life on West Island
  const treeFruits = buildTreeOfLife(worldGroup, staticColliders, goldMat);

  // 8. East High Watchtower Alabaster Gazebo at (35, 14.5, -24)
  const gazebo = new THREE.Group();
  gazebo.position.set(35.0, 14.5, -24.0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const gx = Math.cos(a) * 4.4;
    const gz = Math.sin(a) * 4.4;
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 4.6, 10),
      marbleMat,
    );
    col.position.set(gx, 2.3, gz);
    col.castShadow = true;
    gazebo.add(col);
    staticColliders.push({
      x: 35.0 + gx,
      z: -24.0 + gz,
      radius: 0.36,
      minY: 14.2,
      maxY: 19.2,
      kind: 'structure',
    });
  }
  const gazeboDome = new THREE.Mesh(
    new THREE.SphereGeometry(4.6, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    goldMat,
  );
  gazeboDome.position.y = 4.55;
  gazebo.add(gazeboDome);
  worldGroup.add(gazebo);

  // 9. Graceful Celestial Olive & Cypress Garden Trees around Arrival & Central Plaza
  const cypressMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: 0x3da862, roughness: 0.68 }),
    { colorHex: 0xffe896, power: 2.6, strength: 0.28 },
  );
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x9c6e3b, roughness: 0.85 });
  (
    [
      [-13.5, 44.0, 1.1],
      [13.0, 44.5, 1.15],
      [-12.5, 34.5, 1.0],
      [12.0, 35.0, 1.05],
      [25.5, 0.5, 1.08],
      [26.5, -8.5, 1.12],
      [-15.5, -48.5, 1.18],
      [15.5, -48.5, 1.18],
    ] as Array<[number, number, number]>
  ).forEach(([cx, cz, sc]) => {
    const cy = getCelestialNaturalHeight(cx, cz);
    if (cy < 2.0) return;
    const t = new THREE.Group();
    t.position.set(cx, cy - 0.1, cz);
    t.scale.setScalar(sc);
    const tr = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.8, 8),
      trunkMat,
    );
    tr.position.y = 0.9;
    tr.castShadow = true;
    t.add(tr);
    for (let k = 0; k < 3; k++) {
      const f = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.35 - k * 0.22, 1),
        cypressMat,
      );
      f.position.y = 2.1 + k * 1.1;
      f.castShadow = true;
      t.add(f);
    }
    worldGroup.add(t);
    staticColliders.push({
      x: cx,
      z: cz,
      radius: 0.42 * sc,
      minY: cy - 0.3,
      maxY: cy + 4.8 * sc,
      kind: 'tree',
    });
  });

  // 10. North Golden City Sanctuary (La Nueva Jerusalén) & Final Golden Portal
  const { portalMaterial, portalCore, portalLight, pearls } =
    buildNewJerusalemSanctuary(worldGroup, staticColliders, marbleMat, goldMat);

  // Soft Flanking Celestial Golden Sunbeams (keeping the Golden City Pearl Arch crisp and glare-free)
  const sunBeamMat = createGodRayMaterial(0xffebb0, 0.075);
  for (const [bx, by, bz, tr, br, bh] of [
    [-38.8, 19.5, -20.5, 3.2, 7.6, 24],
    [-12.5, 22.0, CELESTIAL_PORTAL_POS.z + 4.5, 3.0, 7.2, 25],
    [12.5, 22.0, CELESTIAL_PORTAL_POS.z + 4.5, 3.0, 7.2, 25],
  ] as Array<[number, number, number, number, number, number]>) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(tr, br, bh, 18, 1, true),
      sunBeamMat,
    );
    beam.position.set(bx, by, bz);
    beam.rotation.z = 0.1;
    worldGroup.add(beam);
  }

  // 11. Animated Golden Cloud-Draft Bounce Pads
  const mushroomVisuals: MushroomVisual[] = bouncePadsDef.map((m) => {
    const group = new THREE.Group();
    group.position.set(m.x, m.y, m.z);

    const cloudBase = new THREE.Mesh(
      new THREE.SphereGeometry(m.radius * 0.92, 12, 10),
      cloudPillowMat,
    );
    cloudBase.scale.set(1.15, 0.36, 1.15);
    cloudBase.position.y = 0.2;
    group.add(cloudBase);

    const capGroup = new THREE.Group();
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(m.radius * 0.78, 0.11, 8, 24),
      new THREE.MeshBasicMaterial({
        color: m.capColor,
        transparent: true,
        opacity: 0.88,
      }),
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = 0.45;
    capGroup.add(haloRing);

    const updraft = new THREE.Mesh(
      new THREE.ConeGeometry(m.radius * 0.82, 2.6, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfff0a8,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    updraft.rotation.x = Math.PI;
    updraft.position.y = 1.5;
    capGroup.add(updraft);

    group.add(capGroup);
    worldGroup.add(group);
    return { id: m.id, group, capGroup, baseY: m.y, bounceAnim: 0 };
  });

  // 12. Celestial Golden Motes, Stars, Chests, Halo Wind Rings, NPCs & Isaiah 11 Wildlife
  const motes = createAmbientMotesPool({
    count: 180,
    boundsX: [-58, 58],
    boundsY: [2.5, 26.0],
    boundsZ: [-64, 54],
    primaryHex: 0xffe485,
    secondaryHex: 0x9cf4ff,
    size: 0.34,
    opacity: 0.72,
    speed: 0.75,
  });
  worldGroup.add(motes.points);

  const starVisuals = createStarVisuals(worldGroup, starsDef);
  const chestVisuals = gemsDef.map((g) => {
    const cv = createBiblicalTreasureChest(g, chestWoodMat);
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
    0xffe478,
    0x8ef5ff,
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

  const creatures = buildCelestialCreatures(worldGroup);
  const dynamicColliders: SolidCollider[] = creatures
    .map((c) => c.collider)
    .filter((col): col is SolidCollider => Boolean(col));

  const sparkles = createSparklePool(280);
  worldGroup.add(sparkles.points);

  function update(t: number, dt: number, portalAwakened: boolean): void {
    crystalWaterMat.uniforms.uTime.value = t;
    waterfallMat.uniforms.uTime.value = t;
    sunBeamMat.uniforms.uTime.value = t;
    motes.update(t, dt);

    for (let i = 0; i < cloudClusters.length; i++) {
      cloudClusters[i].position.y += Math.sin(t * 0.55 + i) * 0.003;
    }

    for (let i = 0; i < cloudStoneMeshes.length; i++) {
      cloudStoneMeshes[i].position.y =
        CELESTIAL_CLOUD_STONES[i].topY + Math.sin(t * 1.4 + i * 1.3) * 0.09;
    }

    for (let i = 0; i < treeFruits.length; i++) {
      treeFruits[i].scale.setScalar(0.95 + Math.sin(t * 2.8 + i) * 0.09);
    }

    for (let i = 0; i < pearls.length; i++) {
      pearls[i].rotation.y = t * 0.5 + i;
    }

    for (const mv of mushroomVisuals) {
      mv.capGroup.rotation.y += dt * 3.6;
      if (mv.bounceAnim > 0) {
        mv.bounceAnim = Math.max(0, mv.bounceAnim - dt * 3.5);
        const s = 1 + Math.sin(mv.bounceAnim * Math.PI * 3) * 0.28 * mv.bounceAnim;
        mv.capGroup.scale.set(s, 1.32, s);
      } else {
        mv.capGroup.scale.set(1, 0.96 + Math.sin(t * 4.0 + mv.baseY) * 0.08, 1);
      }
    }

    for (const c of creatures) {
      const aTime = t * c.speed + c.phase;
      if (c.kind === 'lion' || c.kind === 'lamb' || c.kind === 'deer') {
        const cx = c.originX + Math.cos(aTime) * c.radius;
        const cz = c.originZ + Math.sin(aTime) * c.radius;
        const cy = getCelestialGroundHeight(cx, cz);
        const hop =
          c.kind === 'lamb'
            ? Math.abs(Math.sin(aTime * 3.0)) * 0.08
            : c.kind === 'deer'
              ? Math.abs(Math.sin(aTime * 2.4)) * 0.06
              : 0;
        c.rig.group.position.set(cx, cy + hop, cz);
        c.rig.group.rotation.y = -aTime;
        animateAnimalRig(
          c.rig,
          t,
          c.phase,
          c.kind === 'lion' ? 0.8 : c.kind === 'deer' ? 1.05 : 0.95,
        );
        if (c.collider) {
          c.collider.x = cx;
          c.collider.z = cz;
          c.collider.minY = cy - 0.25;
          c.collider.maxY = cy + (c.kind === 'deer' ? 1.85 : c.kind === 'lion' ? 1.45 : 1.0);
        }
      } else if (c.kind === 'eagle' || c.kind === 'dove') {
        c.rig.group.position.set(
          c.originX + Math.cos(aTime) * c.radius,
          c.originY + Math.sin(aTime * 1.9) * 0.8,
          c.originZ + Math.sin(aTime) * c.radius,
        );
        c.rig.group.rotation.y = -aTime;
        animateAnimalRig(c.rig, t, c.phase, c.kind === 'eagle' ? 0.85 : 1.15);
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
