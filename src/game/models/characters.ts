import * as THREE from 'three';
import { applyNintendoRimLight } from '../nintendoVisuals';
import type { NpcDef } from '../phase1Logic';
import { createClothFabricTextures, createEyeTexture } from '../textures';

export interface NpcVisual {
  id: NpcDef['id'];
  def: NpcDef;
  group: THREE.Group;
  headPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  markerMesh: THREE.Mesh;
  baseY: number;
}

interface CharacterStyle {
  skinHex: number;
  hairHex: number;
  robeHex: number;
  trimHex: number;
  capeHex?: number;
  skirt?: boolean;
  beard?: 'short' | 'full' | 'patriarch';
  headwear:
    | 'pirate'
    | 'safari'
    | 'diadem'
    | 'scarf'
    | 'miner'
    | 'headband'
    | 'elder_hood'
    | 'scribe_cap'
    | 'veil'
    | 'shepherd'
    | 'keffiyeh'
    | 'soldier_band'
    | 'mariner_cap'
    | 'crown'
    | 'halo'
    | 'wheat_crown';
  prop:
    | 'spyglass'
    | 'lantern'
    | 'scroll'
    | 'basket'
    | 'pickaxe'
    | 'jar'
    | 'crystal_staff'
    | 'bible'
    | 'tambourine'
    | 'crook_harp'
    | 'staff'
    | 'shofar'
    | 'mallet'
    | 'oar'
    | 'olive_branch'
    | 'fire_staff'
    | 'wheat'
    | 'proverbs'
    | 'trumpet';
  wings?: boolean;
}

const CHARACTER_STYLES: Record<NpcDef['id'], CharacterStyle> = {
  // World 1: Isla Tropical
  captain: {
    skinHex: 0xe3a87d,
    hairHex: 0x4f2c1a,
    robeHex: 0xb8292f,
    trimHex: 0xffcf40,
    capeHex: 0x262d3d,
    beard: 'full',
    headwear: 'pirate',
    prop: 'spyglass',
  },
  mateo: {
    skinHex: 0xebba94,
    hairHex: 0x4a2e1b,
    robeHex: 0x2c7d4d,
    trimHex: 0xd9923b,
    headwear: 'safari',
    prop: 'lantern',
  },
  ixchel: {
    skinHex: 0xe2a87e,
    hairHex: 0x241714,
    robeHex: 0xf4e6be,
    trimHex: 0x2bb8c4,
    capeHex: 0x1e8f96,
    skirt: true,
    headwear: 'diadem',
    prop: 'scroll',
  },
  ana: {
    skinHex: 0xebba94,
    hairHex: 0x52301d,
    robeHex: 0xd95f4a,
    trimHex: 0x38b6c4,
    skirt: true,
    headwear: 'scarf',
    prop: 'basket',
  },
  // World 2: Caverna Subterránea
  noe: {
    skinHex: 0xe3a87d,
    hairHex: 0x4d3121,
    robeHex: 0x365b8c,
    trimHex: 0xffb300,
    beard: 'short',
    headwear: 'miner',
    prop: 'pickaxe',
  },
  ester: {
    skinHex: 0xeab68f,
    hairHex: 0x2b1914,
    robeHex: 0x7e48a3,
    trimHex: 0xffd56b,
    skirt: true,
    headwear: 'headband',
    prop: 'jar',
  },
  samuel: {
    skinHex: 0xe0a87e,
    hairHex: 0xeeeef0,
    robeHex: 0xf2e7d3,
    trimHex: 0x58d4f5,
    capeHex: 0x3a6a9c,
    beard: 'patriarch',
    headwear: 'elder_hood',
    prop: 'crystal_staff',
  },
  lucas: {
    skinHex: 0xe6b088,
    hairHex: 0x362218,
    robeHex: 0x266e64,
    trimHex: 0xf2c94c,
    capeHex: 0x1e475c,
    beard: 'short',
    headwear: 'scribe_cap',
    prop: 'bible',
  },
  // World 3: Desierto Dorado
  miriam: {
    skinHex: 0xe5ab82,
    hairHex: 0x261814,
    robeHex: 0x1e8f8a,
    trimHex: 0xffcf52,
    capeHex: 0xf4e4c1,
    skirt: true,
    headwear: 'veil',
    prop: 'tambourine',
  },
  david: {
    skinHex: 0xebba94,
    hairHex: 0x7d3b1e,
    robeHex: 0xd97828,
    trimHex: 0xf5ecd5,
    headwear: 'shepherd',
    prop: 'crook_harp',
  },
  caleb: {
    skinHex: 0xdda176,
    hairHex: 0xebeae6,
    robeHex: 0x8f4926,
    trimHex: 0xffcf40,
    capeHex: 0xc97b38,
    beard: 'full',
    headwear: 'keffiyeh',
    prop: 'staff',
  },
  josue: {
    skinHex: 0xe2a67a,
    hairHex: 0x332016,
    robeHex: 0xb8372b,
    trimHex: 0xffd24c,
    capeHex: 0x8a241b,
    beard: 'short',
    headwear: 'soldier_band',
    prop: 'shofar',
  },
  // World 4: El Mar del Arca de Noé
  patriarca_noe: {
    skinHex: 0xe0a67c,
    hairHex: 0xf2f0eb,
    robeHex: 0x7a4e2d,
    trimHex: 0xf2c94c,
    capeHex: 0xefe3c8,
    beard: 'patriarch',
    headwear: 'elder_hood',
    prop: 'mallet',
  },
  pedro: {
    skinHex: 0xe3a87d,
    hairHex: 0x452b1b,
    robeHex: 0x1e74a8,
    trimHex: 0xf2c879,
    beard: 'short',
    headwear: 'headband',
    prop: 'oar',
  },
  jonas: {
    skinHex: 0xdfa277,
    hairHex: 0x382419,
    robeHex: 0x227873,
    trimHex: 0xf5b841,
    capeHex: 0x194f5c,
    beard: 'short',
    headwear: 'mariner_cap',
    prop: 'lantern',
  },
  rebeca: {
    skinHex: 0xebba94,
    hairHex: 0x3a2014,
    robeHex: 0x2e8c57,
    trimHex: 0xffd24c,
    capeHex: 0x56c7e6,
    skirt: true,
    headwear: 'scarf',
    prop: 'olive_branch',
  },
  // World 5: El Jardín Celestial
  elias: {
    skinHex: 0xe0a87e,
    hairHex: 0xe8e4dc,
    robeHex: 0xb84028,
    trimHex: 0xffd24c,
    capeHex: 0xd98026,
    beard: 'patriarch',
    headwear: 'elder_hood',
    prop: 'fire_staff',
  },
  rut: {
    skinHex: 0xebba94,
    hairHex: 0x3d2214,
    robeHex: 0xd96b7a,
    trimHex: 0xffe07d,
    capeHex: 0xf7ecd5,
    skirt: true,
    headwear: 'wheat_crown',
    prop: 'wheat',
  },
  salomon: {
    skinHex: 0xe3aa80,
    hairHex: 0x2b1b14,
    robeHex: 0x623196,
    trimHex: 0xffd54f,
    capeHex: 0x9c2c4a,
    beard: 'short',
    headwear: 'crown',
    prop: 'proverbs',
  },
  gabriel: {
    skinHex: 0xf2c7a4,
    hairHex: 0xf2c86b,
    robeHex: 0xfaf6eb,
    trimHex: 0xffd54f,
    capeHex: 0xd9f2ff,
    headwear: 'halo',
    prop: 'trumpet',
    wings: true,
  },
};

let sharedEyeTex: THREE.CanvasTexture | null = null;
let sharedClothTex: ReturnType<typeof createClothFabricTextures> | null = null;

function getSharedCharacterTextures() {
  if (!sharedEyeTex) {
    sharedEyeTex = createEyeTexture();
  }
  if (!sharedClothTex) {
    sharedClothTex = createClothFabricTextures(2);
  }
  return { eyeTex: sharedEyeTex, clothTex: sharedClothTex };
}

function buildRoleProp(
  prop: CharacterStyle['prop'],
  goldMat: THREE.Material,
  woodMat: THREE.Material,
  trimMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.72 });

  if (prop === 'spyglass') {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.048, 0.36, 10), goldMat);
    tube.rotation.x = Math.PI * 0.42;
    tube.position.set(0, -0.05, 0.14);
    g.add(tube);
  } else if (prop === 'lantern') {
    const frame = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 8), goldMat);
    frame.position.set(0, -0.18, 0.08);
    g.add(frame);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), glowMat);
    core.position.set(0, -0.18, 0.08);
    g.add(core);
  } else if (prop === 'scroll') {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 10), pageMat);
    roll.rotation.z = Math.PI * 0.35;
    roll.position.set(0, -0.04, 0.1);
    g.add(roll);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), goldMat);
    ribbon.rotation.z = Math.PI * 0.35;
    ribbon.position.set(0, -0.04, 0.1);
    g.add(ribbon);
  } else if (prop === 'basket') {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.2, 10), woodMat);
    basket.position.set(0, -0.16, 0.1);
    g.add(basket);
    const loaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xdea152, roughness: 0.75 }),
    );
    loaf.scale.set(1.2, 0.7, 0.9);
    loaf.position.set(0, -0.05, 0.1);
    g.add(loaf);
  } else if (prop === 'pickaxe') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.78, 8), woodMat);
    handle.position.set(0, 0.14, 0.06);
    g.add(handle);
    const head = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 6, 12, Math.PI * 0.75), goldMat);
    head.rotation.z = Math.PI * 0.12;
    head.position.set(0, 0.44, 0.06);
    g.add(head);
  } else if (prop === 'jar') {
    const clay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.11, 0.26, 10),
      new THREE.MeshStandardMaterial({ color: 0xb8643b, roughness: 0.72 }),
    );
    clay.position.set(0, -0.08, 0.12);
    g.add(clay);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), pageMat);
    scroll.position.set(0, 0.08, 0.12);
    g.add(scroll);
  } else if (prop === 'crystal_staff' || prop === 'fire_staff' || prop === 'staff') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 1.65, 8), woodMat);
    pole.position.set(0, 0.12, 0.06);
    g.add(pole);
    if (prop === 'crystal_staff') {
      const orb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.11, 0),
        new THREE.MeshStandardMaterial({
          color: 0x58f4ff,
          emissive: 0x1ea8c7,
          emissiveIntensity: 0.9,
          roughness: 0.15,
        }),
      );
      orb.position.set(0, 1.0, 0.06);
      g.add(orb);
    } else if (prop === 'fire_staff') {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 8), glowMat);
      flame.position.set(0, 1.04, 0.06);
      g.add(flame);
    }
  } else if (prop === 'bible' || prop === 'proverbs') {
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.3),
      prop === 'proverbs' ? goldMat : new THREE.MeshStandardMaterial({ color: 0x6b2c1d, roughness: 0.55 }),
    );
    book.rotation.x = 0.35;
    book.position.set(0, -0.04, 0.14);
    g.add(book);
    const pages = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.26), pageMat);
    pages.rotation.x = 0.35;
    pages.position.set(0, -0.02, 0.14);
    g.add(pages);
  } else if (prop === 'tambourine') {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 8, 16), goldMat);
    hoop.position.set(0, 0.0, 0.12);
    g.add(hoop);
    const drum = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), pageMat);
    drum.position.set(0, 0.0, 0.12);
    g.add(drum);
  } else if (prop === 'crook_harp') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 1.5, 8), woodMat);
    pole.position.set(0, 0.08, 0.06);
    g.add(pole);
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.028, 8, 14, Math.PI * 1.3),
      woodMat,
    );
    hook.position.set(0.1, 0.84, 0.06);
    g.add(hook);
  } else if (prop === 'shofar' || prop === 'trumpet') {
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.095, 0.44, 10),
      prop === 'trumpet' ? goldMat : trimMat,
    );
    horn.rotation.x = -Math.PI * 0.45;
    horn.position.set(0, 0.06, 0.2);
    g.add(horn);
  } else if (prop === 'mallet') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.56, 8), woodMat);
    handle.position.set(0, 0.1, 0.08);
    g.add(handle);
    const malletHead = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.24, 10), woodMat);
    malletHead.rotation.z = Math.PI / 2;
    malletHead.position.set(0, 0.38, 0.08);
    g.add(malletHead);
  } else if (prop === 'oar') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.55, 8), woodMat);
    shaft.position.set(0, 0.15, 0.06);
    g.add(shaft);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.04), woodMat);
    blade.position.set(0, -0.58, 0.06);
    g.add(blade);
  } else if (prop === 'olive_branch') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.42, 6), woodMat);
    stem.rotation.x = 0.45;
    stem.position.set(0, 0.08, 0.14);
    g.add(stem);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x45b849, roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const lf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 7, 6), leafMat);
      lf.scale.set(1.4, 0.35, 0.85);
      lf.position.set((i % 2 === 0 ? 1 : -1) * 0.07, 0.06 + i * 0.07, 0.16 + i * 0.04);
      g.add(lf);
    }
  } else if (prop === 'wheat') {
    const wheatMat = new THREE.MeshStandardMaterial({ color: 0xf5c842, roughness: 0.65 });
    for (let i = -1; i <= 1; i++) {
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.52, 6), wheatMat);
      stalk.position.set(i * 0.05, 0.08, 0.1);
      stalk.rotation.z = i * -0.14;
      g.add(stalk);
    }
  }

  return g;
}

export function createFriendlyNpcMesh(def: NpcDef): NpcVisual {
  const style = CHARACTER_STYLES[def.id] || CHARACTER_STYLES.mateo;
  const { eyeTex, clothTex } = getSharedCharacterTextures();

  const group = new THREE.Group();
  group.position.set(def.x, def.y, def.z);
  group.rotation.y = def.yaw;

  const skinMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: style.skinHex, roughness: 0.6 }),
    { colorHex: 0xffe4b8, power: 2.8, strength: 0.25 },
  );
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xe67c6e,
    roughness: 0.72,
  });
  const hairMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: style.hairHex, roughness: 0.68 }),
    { colorHex: 0xfff0d6, power: 3.0, strength: 0.22 },
  );
  const tunicMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: style.robeHex,
      map: clothTex.map,
      normalMap: clothTex.normalMap,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.78,
    }),
    { colorHex: 0xfff0c8, power: 2.6, strength: 0.26 },
  );
  const trimMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({ color: style.trimHex, roughness: 0.42 }),
    { colorHex: 0xffffff, power: 2.6, strength: 0.24 },
  );
  const capeMat = applyNintendoRimLight(
    new THREE.MeshStandardMaterial({
      color: style.capeHex ?? style.trimHex,
      map: clothTex.map,
      roughness: 0.76,
      side: THREE.DoubleSide,
    }),
    { colorHex: 0xfff3d4, power: 2.6, strength: 0.24 },
  );
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x452917, roughness: 0.56 });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xffd54f,
    roughness: 0.22,
    metalness: 0.85,
    clearcoat: 0.6,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b3e1f, roughness: 0.76 });
  const eyeMat = new THREE.MeshPhysicalMaterial({
    map: eyeTex,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // 1. Articulated Legs & Boots (flush on y = 0)
  for (const s of [-0.115, 0.115]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.46, 10), bootMat);
    leg.position.set(s, 0.26, 0);
    leg.castShadow = true;
    group.add(leg);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.1, 6, 10), bootMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(s, 0.06, 0.045);
    group.add(shoe);
  }

  // 2. Layered Tunic / Flared Robe + Belt + Buckle + Optional Mantle/Cape
  if (style.skirt) {
    const skirtPts = [
      new THREE.Vector2(0.18, 0.55),
      new THREE.Vector2(0.32, 0.0),
      new THREE.Vector2(0.3, -0.02),
      new THREE.Vector2(0.17, 0.52),
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 18), tunicMat);
    skirt.position.y = 0.26;
    skirt.castShadow = true;
    group.add(skirt);

    const bodice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.19, 0.42, 16),
      tunicMat,
    );
    bodice.position.y = 0.99;
    bodice.castShadow = true;
    group.add(bodice);
  } else {
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.26, 0.78, 16),
      tunicMat,
    );
    torso.position.y = 0.82;
    torso.castShadow = true;
    group.add(torso);
  }

  // Sash / Leather Belt + Golden Buckle + Shoulder Collar
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.225, 0.23, 0.095, 16),
    trimMat,
  );
  belt.position.y = 0.76;
  group.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.095, 0.04), goldMat);
  buckle.position.set(0, 0.76, 0.225);
  group.add(buckle);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.042, 8, 16),
    trimMat,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.19;
  group.add(collar);

  // Flowing Shoulder Cape / Shawl for elders, royalty, prophets, and messengers
  if (style.capeHex !== undefined) {
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.34, 0.78, 12, 1, true, Math.PI * 0.65, Math.PI * 0.7),
      capeMat,
    );
    cape.position.set(0, 0.82, -0.05);
    cape.castShadow = true;
    group.add(cape);
  }

  // Sculpted Feathered Angel Wings for Messenger Gabriel!
  if (style.wings) {
    const wingMat = applyNintendoRimLight(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffe8a3,
        emissiveIntensity: 0.25,
        roughness: 0.35,
      }),
      { colorHex: 0xfff5c7, power: 2.2, strength: 0.45 },
    );
    const wShape = new THREE.Shape();
    wShape.moveTo(0, 0.1);
    wShape.quadraticCurveTo(0.35, 0.6, 0.75, 0.48);
    wShape.quadraticCurveTo(0.62, -0.05, 0.36, -0.45);
    wShape.quadraticCurveTo(0.12, -0.32, 0, -0.1);
    wShape.closePath();

    for (const s of [-1, 1]) {
      const geo = new THREE.ExtrudeGeometry(wShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 1,
      });
      if (s === -1) geo.scale(-1, 1, 1);
      const wing = new THREE.Mesh(geo, wingMat);
      wing.position.set(s * 0.14, 1.05, -0.18);
      wing.rotation.y = s * -0.42;
      wing.castShadow = true;
      group.add(wing);
    }
  }

  // 3. Expressive Storybook Head Pivot (Glossy Textured Eyes, Brows, Nose, Smile, Hair, Beard, Headwear)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.24, 0);
  group.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.1, 10), skinMat);
  neck.position.y = 0.02;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 16), skinMat);
  head.scale.set(0.98, 1.04, 0.96);
  head.position.y = 0.22;
  head.castShadow = true;
  headPivot.add(head);

  // Ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), skinMat);
    ear.position.set(s * 0.195, 0.21, -0.01);
    headPivot.add(ear);
  }

  // Glossy Textured Eyes + Brows + Nose + Cheeks + Warm Smile
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), eyeMat);
    eye.scale.set(0.96, 1.08, 0.68);
    eye.position.set(s * 0.072, 0.235, 0.175);
    eye.rotation.y = s * 0.16;
    headPivot.add(eye);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.044, 4, 6), hairMat);
    brow.rotation.z = Math.PI / 2 - s * 0.12;
    brow.position.set(s * 0.075, 0.295, 0.18);
    headPivot.add(brow);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), cheekMat);
    cheek.scale.set(1.2, 0.72, 0.38);
    cheek.position.set(s * 0.11, 0.18, 0.16);
    headPivot.add(cheek);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), skinMat);
  nose.scale.set(0.95, 0.9, 1.15);
  nose.position.set(0, 0.2, 0.205);
  headPivot.add(nose);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.04, 0.009, 6, 12, Math.PI * 0.78),
    new THREE.MeshStandardMaterial({ color: 0xa8443d, roughness: 0.5 }),
  );
  smile.rotation.z = Math.PI + Math.PI * 0.11;
  smile.position.set(0, 0.155, 0.188);
  headPivot.add(smile);

  // Sculpted Hair Cap + Back Locks
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.222, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hairMat,
  );
  hairCap.position.set(0, 0.235, -0.018);
  hairCap.rotation.x = -0.18;
  headPivot.add(hairCap);

  if (style.skirt) {
    // Flowing hair locks down back/sides for female characters
    const backHair = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.24, 6, 10), hairMat);
    backHair.position.set(0, 0.08, -0.13);
    headPivot.add(backHair);
  }

  // Facial Hair / Beards
  if (style.beard === 'short') {
    const jawBeard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), hairMat);
    jawBeard.scale.set(1.06, 0.78, 0.72);
    jawBeard.position.set(0, 0.115, 0.09);
    headPivot.add(jawBeard);
  } else if (style.beard === 'full') {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 10), hairMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.05, 0.13);
    headPivot.add(beard);
  } else if (style.beard === 'patriarch') {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.42, 12), hairMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.01, 0.135);
    headPivot.add(beard);
    const mustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.14, 4, 8), hairMat);
    mustache.rotation.z = Math.PI / 2;
    mustache.position.set(0, 0.155, 0.19);
    headPivot.add(mustache);
  }

  // Distinct Headwear
  if (style.headwear === 'pirate') {
    const tricorn = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.13, 3), bootMat);
    tricorn.position.y = 0.4;
    headPivot.add(tricorn);
    const emblem = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), goldMat);
    emblem.position.set(0, 0.41, 0.21);
    headPivot.add(emblem);
  } else if (style.headwear === 'safari') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.035, 18), trimMat);
    brim.position.y = 0.36;
    headPivot.add(brim);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      trimMat,
    );
    dome.position.y = 0.36;
    headPivot.add(dome);
  } else if (style.headwear === 'miner') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.245, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
      trimMat,
    );
    helmet.position.y = 0.28;
    headPivot.add(helmet);
    const lamp = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff8b5 }),
    );
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(0, 0.38, 0.23);
    headPivot.add(lamp);
  } else if (style.headwear === 'crown') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.13, 14), goldMat);
    band.position.y = 0.42;
    headPivot.add(band);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.12, 6), goldMat);
      spike.position.set(Math.cos(a) * 0.19, 0.52, Math.sin(a) * 0.19);
      headPivot.add(spike);
    }
  } else if (style.headwear === 'halo') {
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.23, 0.028, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xffe875 }),
    );
    halo.rotation.x = Math.PI / 2 - 0.12;
    halo.position.set(0, 0.54, -0.02);
    headPivot.add(halo);
  } else if (style.headwear === 'diadem' || style.headwear === 'wheat_crown') {
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 8, 18), goldMat);
    circlet.rotation.x = Math.PI / 2;
    circlet.position.y = 0.35;
    headPivot.add(circlet);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), trimMat);
    crest.position.set(0, 0.38, 0.21);
    headPivot.add(crest);
  } else if (style.headwear === 'veil' || style.headwear === 'scarf' || style.headwear === 'keffiyeh') {
    const wrap = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      capeMat,
    );
    wrap.position.set(0, 0.24, -0.02);
    headPivot.add(wrap);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.028, 8, 18), goldMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.34;
    headPivot.add(band);
  } else if (style.headwear === 'mariner_cap' || style.headwear === 'scribe_cap') {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capeMat,
    );
    cap.position.y = 0.28;
    headPivot.add(cap);
  } else if (style.headwear === 'headband' || style.headwear === 'shepherd' || style.headwear === 'soldier_band') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.032, 8, 18), trimMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.33;
    headPivot.add(band);
  }

  // 4. Articulated Left Arm (holding unique role prop) + Right Arm (friendly waving!)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.24, 1.12, 0);
  const leftSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.3, 6, 10), tunicMat);
  leftSleeve.position.set(-0.04, -0.18, 0.02);
  leftSleeve.rotation.z = 0.16;
  leftSleeve.castShadow = true;
  leftArmPivot.add(leftSleeve);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
  leftHand.position.set(-0.07, -0.36, 0.06);
  leftArmPivot.add(leftHand);

  const propGroup = buildRoleProp(style.prop, goldMat, woodMat, trimMat);
  propGroup.position.set(-0.08, -0.36, 0.08);
  leftArmPivot.add(propGroup);
  group.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.24, 1.12, 0);
  const rightSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.3, 6, 10), tunicMat);
  rightSleeve.position.set(0.05, 0.14, 0);
  rightSleeve.castShadow = true;
  rightArmPivot.add(rightSleeve);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), skinMat);
  rightHand.position.set(0.06, 0.32, 0);
  rightArmPivot.add(rightHand);
  group.add(rightArmPivot);

  // Floating Golden Biblical Challenge Diamond Marker above head
  const markerMesh = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xff9d00,
      emissiveIntensity: 0.78,
      roughness: 0.2,
    }),
  );
  markerMesh.position.y = 2.24;
  group.add(markerMesh);

  return {
    id: def.id,
    def,
    group,
    headPivot,
    rightArmPivot,
    leftArmPivot,
    markerMesh,
    baseY: def.y,
  };
}
