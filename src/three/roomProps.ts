import * as THREE from 'three';
import { RoomSpot, RoomTheme, StageLevel, UiLanguage } from '../types/game';
import {
  LabelBadgeMode,
  createClockFaceTexture,
  createConsoleScreenTexture,
  createFloorTexture,
  createGlobeTexture,
  createMirrorTexture,
  createWallTexture,
  drawSpotBadgeTexture,
  getStageVisualConfig,
} from './materials';

export interface SpotVisualHandle {
  spot: RoomSpot;
  group: THREE.Group;
  beaconMesh: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  localLight?: THREE.PointLight;
  animatedPart?: THREE.Object3D;
  labelSprite: THREE.Sprite;
  labelMaterial: THREE.SpriteMaterial;
  labelCanvas: HTMLCanvasElement;
  labelTexture: THREE.CanvasTexture;
  currentBadgeKey: string;
}

export interface PillarCollider {
  x: number;
  z: number;
  r: number;
}

export interface BuiltRoomScene {
  rootGroup: THREE.Group;
  spotHandles: Map<string, SpotVisualHandle>;
  interactiveMeshes: THREE.Object3D[];
  pillarColliders: PillarCollider[];
  disposeables: Array<{ dispose: () => void }>;
}

const BOOK_COLORS = [0x991b1b, 0x1e40af, 0x065f46, 0x92400e, 0x5b21b6, 0xb45309];

function tagInteractive(obj: THREE.Object3D, spotId: string) {
  obj.userData.spotId = spotId;
}

export function buildRoomArchitectureAndProps(
  theme: RoomTheme,
  spots: RoomSpot[],
  stage: StageLevel,
  maxAniso: number,
  lang: UiLanguage,
  shadowsEnabled: boolean
): BuiltRoomScene {
  const { palette } = getStageVisualConfig(theme.id, stage);
  const rootGroup = new THREE.Group();
  const disposeables: Array<{ dispose: () => void }> = [];
  const interactiveMeshes: THREE.Object3D[] = [];
  const spotHandles = new Map<string, SpotVisualHandle>();
  const pillarColliders: PillarCollider[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposeables.push(item);
    return item;
  };

  // Shared Architectural Materials
  const floorTex = track(createFloorTexture(theme.id, stage, maxAniso));
  const wallTex = track(createWallTexture(theme.id, stage, maxAniso));

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: theme.id === 'atrium' ? 0.35 : 0.72,
      metalness: 0.06,
    })
  );
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.84,
      metalness: 0.05,
    })
  );
  const ceilingMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.ceilingColor,
      roughness: 0.92,
      metalness: 0.05,
    })
  );
  const woodMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.woodColor,
      roughness: 0.58,
      metalness: 0.08,
    })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.trimColor,
      roughness: 0.28,
      metalness: 0.85,
    })
  );
  const metalMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.metalColor,
      roughness: 0.34,
      metalness: 0.84,
    })
  );
  const darkStoneMat = track(
    new THREE.MeshStandardMaterial({
      color: stage === 3 ? 0x1b1922 : 0x262933,
      roughness: 0.78,
      metalness: 0.14,
    })
  );

  // Room shell: 18m x 18m floor (-9..+9), ceiling height 5.4m
  const ROOM_SIZE = 18;
  const WALL_H = 5.4;

  const floorGeo = track(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = shadowsEnabled;
  rootGroup.add(floor);

  const ceilingGeo = track(new THREE.PlaneGeometry(ROOM_SIZE, ROOM_SIZE));
  const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = WALL_H;
  rootGroup.add(ceiling);

  // Stage-specific central floor ornament & overhead fixture
  const rugGeo = track(
    stage === 3
      ? new THREE.RingGeometry(2.0, 4.1, 6)
      : new THREE.RingGeometry(1.7, 3.5, 40)
  );
  const rugMat = track(
    new THREE.MeshStandardMaterial({
      color: stage === 3 ? 0xb45309 : palette.accentHex,
      roughness: 0.88,
      metalness: 0.12,
      transparent: true,
      opacity: stage === 1 ? 0.24 : 0.16,
    })
  );
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.y = 0.012;
  rootGroup.add(rug);

  // Overhead chandelier (brighter in Stage 1, dimmer/eerie in Stages 2 & 3)
  const chandelier = new THREE.Group();
  chandelier.position.set(0, WALL_H - 0.1, 0);
  const chain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 10)), trimMat);
  chain.position.y = -0.45;
  chandelier.add(chain);

  const cRing = new THREE.Mesh(track(new THREE.TorusGeometry(stage === 3 ? 1.45 : 1.1, 0.07, 10, 28)), trimMat);
  cRing.rotation.x = Math.PI / 2;
  cRing.position.y = -0.9;
  chandelier.add(cRing);

  const bulbGeo = track(new THREE.SphereGeometry(0.12, 10, 8));
  const bulbMat = track(
    new THREE.MeshBasicMaterial({
      color: stage === 1 ? palette.hemiSky : stage === 2 ? 0x93c5fd : 0xf59e0b,
    })
  );
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = stage === 3 ? 1.45 : 1.1;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(Math.cos(a) * r, -0.84, Math.sin(a) * r);
    chandelier.add(bulb);
  }
  rootGroup.add(chandelier);

  // 4 Enclosing Walls
  const wallGeo = track(new THREE.PlaneGeometry(ROOM_SIZE, WALL_H));
  const wallConfigs: Array<{ x: number; z: number; ry: number }> = [
    { x: 0, z: -ROOM_SIZE / 2, ry: 0 },
    { x: 0, z: ROOM_SIZE / 2, ry: Math.PI },
    { x: -ROOM_SIZE / 2, z: 0, ry: Math.PI / 2 },
    { x: ROOM_SIZE / 2, z: 0, ry: -Math.PI / 2 },
  ];
  for (const wc of wallConfigs) {
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(wc.x, WALL_H / 2, wc.z);
    wall.rotation.y = wc.ry;
    wall.receiveShadow = shadowsEnabled;
    rootGroup.add(wall);
  }

  // Corner Architectural Columns
  const cornerColGeo = track(new THREE.BoxGeometry(0.7, WALL_H, 0.7));
  for (const cx of [-8.7, 8.7]) {
    for (const cz of [-8.7, 8.7]) {
      const col = new THREE.Mesh(cornerColGeo, darkStoneMat);
      col.position.set(cx, WALL_H / 2, cz);
      col.castShadow = shadowsEnabled;
      rootGroup.add(col);
    }
  }

  // Stage 2 & Stage 3 Interior Structural Columns for Real Maze-Like Depth & Mystery Sightlines
  const interiorPillarCoords: Array<[number, number]> =
    stage === 2
      ? [
          [-4.2, -1.6],
          [4.2, -1.6],
        ]
      : stage === 3
        ? [
            [-4.6, -3.5],
            [4.6, -3.5],
            [-4.6, 2.8],
            [4.6, 2.8],
          ]
        : [];

  if (interiorPillarCoords.length > 0) {
    const pShaftGeo = track(new THREE.CylinderGeometry(0.42, 0.48, WALL_H - 0.3, 16));
    const pBaseGeo = track(new THREE.BoxGeometry(1.15, 0.3, 1.15));
    for (const [px, pz] of interiorPillarCoords) {
      const base = new THREE.Mesh(pBaseGeo, darkStoneMat);
      base.position.set(px, 0.15, pz);
      const cap = new THREE.Mesh(pBaseGeo, trimMat);
      cap.position.set(px, WALL_H - 0.15, pz);
      const shaft = new THREE.Mesh(pShaftGeo, darkStoneMat);
      shaft.position.set(px, WALL_H / 2, pz);
      shaft.castShadow = shadowsEnabled;
      rootGroup.add(base, shaft, cap);
      pillarColliders.push({ x: px, z: pz, r: 0.65 });
    }
  }

  // Specialized Procedural Textures for Realistic New Props
  const consoleTex = track(createConsoleScreenTexture(theme.id));
  const consoleScreenMat = track(new THREE.MeshBasicMaterial({ map: consoleTex }));
  const clockTex = track(createClockFaceTexture());
  const clockMat = track(new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.45 }));
  const mirrorTex = track(createMirrorTexture());
  const mirrorMat = track(
    new THREE.MeshStandardMaterial({
      map: mirrorTex,
      roughness: 0.12,
      metalness: 0.88,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
    })
  );
  const globeTex = track(createGlobeTexture());
  const globeMat = track(
    new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.38,
      metalness: 0.35,
    })
  );
  const lampGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );

  const beaconGeo = track(new THREE.OctahedronGeometry(0.14, 0));
  const haloGeo = track(new THREE.RingGeometry(0.55, 0.72, 28));

  // Build each interactive spot as a 3-12 part realistic 3D model grounded at y = 0
  for (const spot of spots) {
    const group = new THREE.Group();
    group.position.set(spot.worldX, 0, spot.worldZ);
    group.rotation.y = spot.rotY;

    let animatedPart: THREE.Object3D | undefined;
    let localLight: THREE.PointLight | undefined;
    let labelHeight = 2.5;

    if (spot.kind === 'lamp') {
      labelHeight = 2.65;
      // Ornate Victorian Standing Lamp with real local light glow
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.42, 0.18, 16)), darkStoneMat);
      base.position.set(0, 0.09, 0);
      const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.09, 1.65, 12)), trimMat);
      pole.position.set(0, 1.0, 0);
      const collar = new THREE.Mesh(track(new THREE.TorusGeometry(0.18, 0.035, 8, 18)), trimMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 1.72, 0);
      const shade = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.28, 0.42, 12)), lampGlassMat);
      shade.position.set(0, 1.94, 0);
      const cap = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.18, 12)), metalMat);
      cap.position.set(0, 2.22, 0);
      animatedPart = shade;

      localLight = new THREE.PointLight(0xfbbf24, stage === 1 ? 6 : 8.5, 6.5, 1.7);
      localLight.position.set(0, 2.05, 0.15);
      group.add(localLight);

      group.add(base, pole, collar, shade, cap);
      [base, pole, collar, shade, cap].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(base, pole, shade, cap);
    } else if (spot.kind === 'clock') {
      labelHeight = 3.0;
      // Tall Grandfather Clock with Clock Dial & Swinging Pendulum
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.25, 0.62)), woodMat);
      plinth.position.set(0, 0.125, 0);
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 1.65, 0.48)), woodMat);
      body.position.set(0, 1.08, 0);
      body.castShadow = shadowsEnabled;
      const hood = new THREE.Mesh(track(new THREE.BoxGeometry(0.92, 0.68, 0.54)), woodMat);
      hood.position.set(0, 2.2, 0);
      const dial = new THREE.Mesh(track(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 24)), clockMat);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0, 2.2, 0.26);

      // Swinging pendulum inside dark recess
      const pendGroup = new THREE.Group();
      pendGroup.position.set(0, 1.72, 0.26);
      const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 8)), trimMat);
      rod.position.y = -0.34;
      const bob = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16)), trimMat);
      bob.rotation.x = Math.PI / 2;
      bob.position.y = -0.68;
      pendGroup.add(rod, bob);
      animatedPart = pendGroup;

      group.add(plinth, body, hood, dial, pendGroup);
      [plinth, body, hood, dial, rod, bob].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(body, hood, dial, bob);
    } else if (spot.kind === 'mirror') {
      labelHeight = 2.95;
      // Ornate Carved Mirror & Twin Candle Sconces
      const baseTable = new THREE.Mesh(track(new THREE.BoxGeometry(1.45, 0.72, 0.45)), darkStoneMat);
      baseTable.position.set(0, 0.36, 0.06);
      const frame = new THREE.Mesh(track(new THREE.BoxGeometry(1.32, 1.78, 0.14)), trimMat);
      frame.position.set(0, 1.62, 0);
      const glass = new THREE.Mesh(track(new THREE.PlaneGeometry(1.06, 1.52)), mirrorMat);
      glass.position.set(0, 1.62, 0.08);
      const candleL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 10)), lampGlassMat);
      candleL.position.set(-0.52, 0.83, 0.16);
      const candleR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.05, 0.22, 10)), lampGlassMat);
      candleR.position.set(0.52, 0.83, 0.16);
      animatedPart = glass;

      localLight = new THREE.PointLight(0x38bdf8, 4.5, 5.0, 1.8);
      localLight.position.set(0, 1.55, 0.45);
      group.add(localLight);

      group.add(baseTable, frame, glass, candleL, candleR);
      [baseTable, frame, glass, candleL, candleR].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(baseTable, frame, glass);
    } else if (spot.kind === 'globe') {
      labelHeight = 2.35;
      // Celestial Brass Globe on Carved Stand
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.45, 0.56, 0.22, 16)), woodMat);
      base.position.set(0, 0.11, 0);
      const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 0.78, 12)), woodMat);
      stem.position.set(0, 0.61, 0);
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.54, 0.035, 10, 28)), trimMat);
      ring.position.set(0, 1.42, 0);
      const sphere = new THREE.Mesh(track(new THREE.SphereGeometry(0.44, 22, 16)), globeMat);
      sphere.position.set(0, 1.42, 0);
      animatedPart = sphere;

      group.add(base, stem, ring, sphere);
      [base, stem, ring, sphere].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(base, stem, ring, sphere);
    } else if (spot.kind === 'alcove') {
      labelHeight = 2.8;
      // Deep Recessed Stone Wall Niche with Flickering Altar & Crystal
      const pillarL = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.25, 0.45)), darkStoneMat);
      pillarL.position.set(-0.68, 1.125, 0);
      const pillarR = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 2.25, 0.45)), darkStoneMat);
      pillarR.position.set(0.68, 1.125, 0);
      const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.75, 0.28, 0.52)), darkStoneMat);
      lintel.position.set(0, 2.34, 0);
      const altar = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.86, 0.42)), woodMat);
      altar.position.set(0, 0.43, 0.02);
      const crystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.22, 0)), lampGlassMat);
      crystal.position.set(0, 1.24, 0.06);
      animatedPart = crystal;

      localLight = new THREE.PointLight(0xf59e0b, 6.5, 5.5, 1.8);
      localLight.position.set(0, 1.35, 0.45);
      group.add(localLight);

      group.add(pillarL, pillarR, lintel, altar, crystal);
      [pillarL, pillarR, lintel, altar, crystal].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(pillarL, pillarR, altar, crystal);
    } else if (spot.kind === 'door') {
      labelHeight = 3.15;
      const step = new THREE.Mesh(track(new THREE.BoxGeometry(1.7, 0.1, 0.45)), darkStoneMat);
      step.position.set(0, 0.05, 0.15);
      const pillarGeo = track(new THREE.BoxGeometry(0.22, 2.5, 0.28));
      const leftP = new THREE.Mesh(pillarGeo, trimMat);
      leftP.position.set(-0.75, 1.25, 0.05);
      const rightP = new THREE.Mesh(pillarGeo, trimMat);
      rightP.position.set(0.75, 1.25, 0.05);
      const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.82, 0.24, 0.34)), trimMat);
      lintel.position.set(0, 2.55, 0.06);

      const doorPivot = new THREE.Group();
      doorPivot.position.set(-0.62, 0, 0.08);
      const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.26, 2.38, 0.12)), woodMat);
      leaf.position.set(0.63, 1.22, 0);
      leaf.castShadow = shadowsEnabled;
      const knob = new THREE.Mesh(track(new THREE.SphereGeometry(0.08, 12, 10)), trimMat);
      knob.position.set(1.1, 1.12, 0.09);
      const lockPlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.28, 0.04)), metalMat);
      lockPlate.position.set(1.1, 1.12, 0.06);
      doorPivot.add(leaf, knob, lockPlate);
      animatedPart = doorPivot;

      group.add(step, leftP, rightP, lintel, doorPivot);
      [step, leftP, rightP, lintel, leaf, knob, lockPlate].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(leaf, leftP, rightP, lintel);
    } else if (spot.kind === 'exit') {
      labelHeight = 3.75;
      const step = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 0.14, 0.7)), darkStoneMat);
      step.position.set(0, 0.07, 0.2);

      const pillarGeo = track(new THREE.BoxGeometry(0.38, 3.2, 0.45));
      const leftP = new THREE.Mesh(pillarGeo, trimMat);
      leftP.position.set(-1.35, 1.6, 0.1);
      const rightP = new THREE.Mesh(pillarGeo, trimMat);
      rightP.position.set(1.35, 1.6, 0.1);

      const archTop = new THREE.Mesh(track(new THREE.BoxGeometry(3.3, 0.4, 0.52)), trimMat);
      archTop.position.set(0, 3.25, 0.12);

      const leftLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.95, 0.16)), darkStoneMat);
      leftLeaf.position.set(-0.56, 1.52, 0.08);
      const rightLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 2.95, 0.16)), darkStoneMat);
      rightLeaf.position.set(0.56, 1.52, 0.08);

      const sealRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.45, 0.06, 12, 28)), trimMat);
      sealRing.position.set(0, 1.65, 0.2);
      animatedPart = sealRing;

      group.add(step, leftP, rightP, archTop, leftLeaf, rightLeaf, sealRing);
      [step, leftP, rightP, archTop, leftLeaf, rightLeaf, sealRing].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(leftLeaf, rightLeaf, sealRing, leftP, rightP);
    } else if (spot.kind === 'chest') {
      labelHeight = 1.95;
      const footGeo = track(new THREE.BoxGeometry(0.14, 0.12, 0.14));
      for (const [fx, fz] of [
        [-0.5, -0.32],
        [0.5, -0.32],
        [-0.5, 0.32],
        [0.5, 0.32],
      ]) {
        const foot = new THREE.Mesh(footGeo, metalMat);
        foot.position.set(fx, 0.06, fz);
        tagInteractive(foot, spot.id);
        group.add(foot);
      }
      const baseBox = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 0.56, 0.78)), woodMat);
      baseBox.position.set(0, 0.4, 0);
      baseBox.castShadow = shadowsEnabled;
      const band1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.58, 0.82)), trimMat);
      band1.position.set(-0.36, 0.4, 0);
      const band2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.58, 0.82)), trimMat);
      band2.position.set(0.36, 0.4, 0);

      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.68, -0.38);
      const lid = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 0.28, 0.8)), woodMat);
      lid.position.set(0, 0.14, 0.38);
      const clasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.22, 0.08)), trimMat);
      clasp.position.set(0, 0.02, 0.78);
      lidPivot.add(lid, clasp);
      animatedPart = lidPivot;

      group.add(baseBox, band1, band2, lidPivot);
      [baseBox, band1, band2, lid, clasp].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(baseBox, lid, clasp);
    } else if (spot.kind === 'safe') {
      labelHeight = 2.45;
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.45, 0.95)), darkStoneMat);
      plinth.position.set(0, 0.225, 0);
      const safeBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 1.05, 0.85)), metalMat);
      safeBody.position.set(0, 0.975, 0);
      safeBody.castShadow = shadowsEnabled;
      const safeDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.88, 0.08)), darkStoneMat);
      safeDoor.position.set(0, 0.975, 0.43);

      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(0, 0.98, 0.49);
      const wheel = new THREE.Mesh(track(new THREE.TorusGeometry(0.2, 0.035, 10, 24)), trimMat);
      const spoke1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.04, 0.04)), trimMat);
      const spoke2 = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.38, 0.04)), trimMat);
      wheelGroup.add(wheel, spoke1, spoke2);
      animatedPart = wheelGroup;

      group.add(plinth, safeBody, safeDoor, wheelGroup);
      [plinth, safeBody, safeDoor, wheel, spoke1, spoke2].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(safeBody, safeDoor, wheel);
    } else if (spot.kind === 'desk') {
      labelHeight = 2.2;
      const legGeo = track(new THREE.BoxGeometry(0.12, 0.78, 0.12));
      for (const [lx, lz] of [
        [-0.78, -0.4],
        [0.78, -0.4],
        [-0.78, 0.4],
        [0.78, 0.4],
      ]) {
        const leg = new THREE.Mesh(legGeo, woodMat);
        leg.position.set(lx, 0.39, lz);
        tagInteractive(leg, spot.id);
        group.add(leg);
      }
      const top = new THREE.Mesh(track(new THREE.BoxGeometry(1.78, 0.12, 1.02)), woodMat);
      top.position.set(0, 0.82, 0);
      top.castShadow = shadowsEnabled;
      const drawer = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.2, 0.86)), trimMat);
      drawer.position.set(0, 0.68, 0);
      const bookMat = track(new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.85 }));
      const book = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.06, 0.34)), bookMat);
      book.position.set(-0.22, 0.91, 0.08);
      book.rotation.y = 0.2;

      const lantern = new THREE.Mesh(track(new THREE.CylinderGeometry(0.1, 0.13, 0.28, 12)), lampGlassMat);
      lantern.position.set(0.45, 1.02, -0.1);
      animatedPart = lantern;

      localLight = new THREE.PointLight(0xfbbf24, 3.5, 4.2, 1.8);
      localLight.position.set(0.45, 1.25, -0.1);
      group.add(localLight);

      group.add(top, drawer, book, lantern);
      [top, drawer, book, lantern].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(top, drawer, book, lantern);
    } else if (spot.kind === 'bookshelf') {
      labelHeight = 2.95;
      const frameBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 2.35, 0.1)), woodMat);
      frameBack.position.set(0, 1.18, -0.2);
      const sideL = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.35, 0.5)), woodMat);
      sideL.position.set(-0.7, 1.18, 0);
      const sideR = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 2.35, 0.5)), woodMat);
      sideR.position.set(0.7, 1.18, 0);
      const crown = new THREE.Mesh(track(new THREE.BoxGeometry(1.62, 0.16, 0.58)), trimMat);
      crown.position.set(0, 2.38, 0);
      group.add(frameBack, sideL, sideR, crown);
      [frameBack, sideL, sideR, crown].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(frameBack, sideL, sideR, crown);

      const shelfGeo = track(new THREE.BoxGeometry(1.36, 0.07, 0.44));
      const bookGeo = track(new THREE.BoxGeometry(0.14, 0.36, 0.32));
      for (let s = 0; s < 3; s++) {
        const sy = 0.45 + s * 0.62;
        const shelf = new THREE.Mesh(shelfGeo, woodMat);
        shelf.position.set(0, sy, 0);
        tagInteractive(shelf, spot.id);
        group.add(shelf);
        for (let b = 0; b < 5; b++) {
          const bMat = track(
            new THREE.MeshStandardMaterial({
              color: BOOK_COLORS[(s * 5 + b) % BOOK_COLORS.length],
              roughness: 0.72,
            })
          );
          const book = new THREE.Mesh(bookGeo, bMat);
          book.position.set(-0.46 + b * 0.22, sy + 0.22, 0.02);
          tagInteractive(book, spot.id);
          group.add(book);
          if (s === 1 && b === 2) {
            animatedPart = book;
          }
        }
      }
    } else if (spot.kind === 'cabinet') {
      labelHeight = 2.65;
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 2.05, 0.68)), woodMat);
      body.position.set(0, 1.03, 0);
      body.castShadow = shadowsEnabled;
      const cornice = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 0.16, 0.76)), trimMat);
      cornice.position.set(0, 2.1, 0);
      const doorL = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 1.75, 0.06)), darkStoneMat);
      doorL.position.set(-0.32, 1.0, 0.36);
      const doorR = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 1.75, 0.06)), darkStoneMat);
      doorR.position.set(0.32, 1.0, 0.36);
      const handle = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 10, 8)), trimMat);
      handle.position.set(0.08, 1.0, 0.42);
      animatedPart = doorR;
      group.add(body, cornice, doorL, doorR, handle);
      [body, cornice, doorL, doorR, handle].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(body, doorL, doorR);
    } else if (spot.kind === 'console') {
      labelHeight = 2.25;
      const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.35, 0.95, 0.85)), metalMat);
      base.position.set(0, 0.475, 0);
      const topPanel = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 0.45, 0.55)), darkStoneMat);
      topPanel.position.set(0, 1.12, -0.08);
      topPanel.rotation.x = -0.35;
      const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(1.0, 0.42)), consoleScreenMat);
      screen.position.set(0, 1.24, 0.14);
      screen.rotation.x = -0.35;
      const coil = new THREE.Mesh(track(new THREE.CylinderGeometry(0.09, 0.09, 0.36, 12)), trimMat);
      coil.position.set(0.5, 1.18, 0.15);
      animatedPart = coil;
      group.add(base, topPanel, screen, coil);
      [base, topPanel, screen, coil].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(base, topPanel, screen);
    } else {
      // pedestal
      labelHeight = 2.35;
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.25, 1.05)), darkStoneMat);
      plinth.position.set(0, 0.125, 0);
      const col = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.36, 1.15, 16)), darkStoneMat);
      col.position.set(0, 0.82, 0);
      const cap = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.14, 0.84)), trimMat);
      cap.position.set(0, 1.46, 0);
      const relic = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.26, 0)), trimMat);
      relic.position.set(0, 1.78, 0);
      animatedPart = relic;
      group.add(plinth, col, cap, relic);
      [plinth, col, cap, relic].forEach((m) => tagInteractive(m, spot.id));
      interactiveMeshes.push(plinth, col, cap, relic);
    }

    // Subtle Mysterious Glint Beacon above prop
    const beaconMat = track(
      new THREE.MeshStandardMaterial({
        color: palette.accentHex,
        emissive: palette.accentHex,
        emissiveIntensity: stage === 1 ? 0.85 : 0.45,
        roughness: 0.2,
        metalness: 0.6,
      })
    );
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.position.set(0, labelHeight - 0.52, 0.15);
    tagInteractive(beaconMesh, spot.id);
    interactiveMeshes.push(beaconMesh);
    group.add(beaconMesh);

    const haloMat = track(
      new THREE.MeshBasicMaterial({
        color: palette.accentHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: stage === 1 ? 0.38 : 0.18,
      })
    );
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.rotation.x = -Math.PI / 2;
    haloMesh.position.set(0, 0.025, 0);
    group.add(haloMesh);

    // Floating 3D Sprite Label (fades subtly in dark Stage 2 & Stage 3 until player aims flashlight or nears!)
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 512;
    labelCanvas.height = 148;
    const initMode: LabelBadgeMode = spot.isExit ? 'exitLocked' : 'locked';
    drawSpotBadgeTexture(
      labelCanvas,
      lang === 'ar' ? spot.titleAr : spot.title,
      initMode,
      lang
    );
    const labelTex = track(new THREE.CanvasTexture(labelCanvas));
    labelTex.colorSpace = THREE.SRGBColorSpace;
    const labelSpriteMat = track(
      new THREE.SpriteMaterial({
        map: labelTex,
        transparent: true,
        opacity: stage === 1 || spot.isExit ? 1 : 0.12,
        depthTest: false,
      })
    );
    const labelSprite = new THREE.Sprite(labelSpriteMat);
    labelSprite.position.set(0, labelHeight, 0.22);
    labelSprite.scale.set(2.35, 0.68, 1);
    labelSprite.renderOrder = 2;
    tagInteractive(labelSprite, spot.id);
    interactiveMeshes.push(labelSprite);
    group.add(labelSprite);

    rootGroup.add(group);

    spotHandles.set(spot.id, {
      spot,
      group,
      beaconMesh,
      beaconMat,
      haloMesh,
      haloMat,
      localLight,
      animatedPart,
      labelSprite,
      labelMaterial: labelSpriteMat,
      labelCanvas,
      labelTexture: labelTex,
      currentBadgeKey: `${initMode}|${lang}`,
    });
  }

  return {
    rootGroup,
    spotHandles,
    interactiveMeshes,
    pillarColliders,
    disposeables,
  };
}
