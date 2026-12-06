import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoomSpot, RoomTheme, SpotState, StageLevel, UiLanguage } from '../types/game';
import {
  LabelBadgeMode,
  drawSpotBadgeTexture,
  getStageVisualConfig,
} from './materials';
import { BuiltRoomScene, buildRoomArchitectureAndProps } from './roomProps';

export interface DpadInput {
  turn: number; // -1 right, +1 left (yaw delta)
  move: number; // +1 forward, -1 backward
}

export interface Room3DEngineCallbacks {
  onNearbySpotChange: (spotId: string | null) => void;
  onActivateSpot: (spotId: string) => void;
  onPoseUpdate: (worldX: number, worldZ: number, yaw: number) => void;
}

const EYE_HEIGHT = 1.66;
const PLAYER_RADIUS = 0.55;
const ROOM_HALF_LIMIT = 8.15;
const INTERACT_DISTANCE = 4.1;

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

export class Room3DEngine {
  private container: HTMLElement;
  private callbacks: Room3DEngineCallbacks;
  private theme: RoomTheme;
  private spots: RoomSpot[];
  private stage: StageLevel;
  private lang: UiLanguage;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget;
  private builtScene: BuiltRoomScene;
  private exitLight: THREE.PointLight;
  private flashlight: THREE.SpotLight;

  private isSoftwareGl = false;
  private rafId = 0;
  private syncTimerId = 0;
  private disposed = false;

  // Player 3D pose state (zero React setState per frame)
  private posX = 0;
  private posZ = 6.2;
  private yaw = 0;
  private targetYaw = 0;
  private pitch = -0.04;
  private targetPitch = -0.04;
  private walkPhase = 0;

  // Input state
  private pressedKeys = new Set<string>();
  private dpad: DpadInput = { turn: 0, move: 0 };
  private paused = false;
  private autoWalkTarget: { spot: RoomSpot; openOnArrive: boolean } | null = null;
  private lastNearbySpotId: string | null = null;
  private lastPoseNotify = 0;

  // Pointer drag-look & click raycast state
  private dragging = false;
  private dragMoved = false;
  private downX = 0;
  private downY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();

  // Synced game state
  private spotStates: Record<string, SpotState> = {};
  private guidedTargetSpotId: string | null = null;
  private hasKey = false;
  private activeOpenReveal: { spotId: string; startTime: number } | null = null;

  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onBlurBound: () => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;

  private tmpDir = new THREE.Vector3();
  private tmpSpotVec = new THREE.Vector3();
  private lastTime = performance.now();

  constructor(
    container: HTMLElement,
    theme: RoomTheme,
    spots: RoomSpot[],
    stage: StageLevel,
    lang: UiLanguage,
    callbacks: Room3DEngineCallbacks
  ) {
    this.container = container;
    this.theme = theme;
    this.spots = spots;
    this.stage = stage;
    this.lang = lang;
    this.callbacks = callbacks;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    const probeCanvas = document.createElement('canvas');
    const probeGl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    this.isSoftwareGl = probeGl ? detectSoftwareWebGL(probeGl) : false;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: this.isSoftwareGl ? 'default' : 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = stage === 1 ? 1.08 : stage === 2 ? 0.98 : 0.92;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.style.cursor = 'grab';
    container.appendChild(this.renderer.domElement);

    const vis = getStageVisualConfig(theme.id, stage);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(vis.palette.fogColor);
    this.scene.fog = new THREE.FogExp2(vis.palette.fogColor, vis.fogDensity);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = vis.envIntensity;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(64, width / height, 0.1, 45);
    this.camera.rotation.order = 'YXZ';
    this.scene.add(this.camera);

    // Player-mounted Lantern / Flashlight Cone (crucial for scanning dark Stage 2 & Stage 3!)
    this.flashlight = new THREE.SpotLight(
      0xfff1d6,
      vis.flashlightIntensity,
      19,
      vis.flashlightAngle,
      0.55,
      1.35
    );
    this.flashlight.position.set(0.16, -0.1, -0.08);
    this.flashlight.target.position.set(0, -0.25, -7);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlight.target);

    // Stage-scaled Ambient & Chandelier Lighting
    const hemi = new THREE.HemisphereLight(
      vis.palette.hemiSky,
      vis.palette.hemiGround,
      vis.ambientIntensity
    );
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(
      0xfff4de,
      stage === 1 ? 0.95 : stage === 2 ? 0.35 : 0.2
    );
    dirLight.position.set(3.5, 5.1, 2.5);
    if (!this.isSoftwareGl) {
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.set(1024, 1024);
      dirLight.shadow.camera.near = 0.5;
      dirLight.shadow.camera.far = 22;
      const d = 10;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      dirLight.shadow.bias = -0.0005;
    }
    this.scene.add(dirLight);

    const centerChandelierLight = new THREE.PointLight(
      vis.palette.hemiSky,
      vis.chandelierIntensity,
      17,
      1.7
    );
    centerChandelierLight.position.set(0, 4.2, 0);
    this.scene.add(centerChandelierLight);

    this.exitLight = new THREE.PointLight(vis.palette.accentHex, stage === 1 ? 6 : 3.5, 9, 1.7);
    this.exitLight.position.set(0, 2.6, -7.4);
    this.scene.add(this.exitLight);

    // Build Stage-Distinct Room Architecture & Realistic Props
    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy());
    this.builtScene = buildRoomArchitectureAndProps(
      theme,
      spots,
      stage,
      maxAniso,
      lang,
      !this.isSoftwareGl
    );
    this.scene.add(this.builtScene.rootGroup);

    this.onResizeBound = this.handleResize.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onBlurBound = this.handleBlur.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('blur', this.onBlurBound);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointermove', this.onPointerMoveBound);
    window.addEventListener('pointerup', this.onPointerUpBound);

    this.applyCameraPose(0);
    this.scheduleNextFrame();
  }

  public resetPose() {
    this.posX = 0;
    this.posZ = 6.2;
    this.yaw = 0;
    this.targetYaw = 0;
    this.pitch = -0.04;
    this.targetPitch = -0.04;
    this.autoWalkTarget = null;
    this.pressedKeys.clear();
    this.dpad = { turn: 0, move: 0 };
    this.applyCameraPose(0);
    this.callbacks.onPoseUpdate(this.posX, this.posZ, this.yaw);
  }

  public setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.pressedKeys.clear();
      this.dpad = { turn: 0, move: 0 };
      this.autoWalkTarget = null;
      this.dragging = false;
    }
  }

  public setDpadInput(next: DpadInput) {
    if (next.turn !== 0 || next.move !== 0) {
      this.autoWalkTarget = null;
    }
    this.dpad = next;
  }

  public walkToSpot(spotId: string, openOnArrive = true) {
    const spot = this.spots.find((s) => s.id === spotId);
    if (!spot) return;
    this.autoWalkTarget = { spot, openOnArrive };
  }

  public triggerSpotOpenEffect(spotId: string) {
    this.activeOpenReveal = { spotId, startTime: performance.now() };
  }

  public syncState(
    spotStates: Record<string, SpotState>,
    guidedTargetSpotId: string | null,
    hasKey: boolean,
    lang: UiLanguage
  ) {
    this.spotStates = spotStates;
    this.guidedTargetSpotId = guidedTargetSpotId;
    this.hasKey = hasKey;
    this.lang = lang;

    const vis = getStageVisualConfig(this.theme.id, this.stage);
    this.exitLight.color.setHex(hasKey ? 0xfbbf24 : vis.palette.accentHex);
    this.exitLight.intensity = hasKey ? 17 : this.stage === 1 ? 6 : 3.5;

    for (const [spotId, handle] of this.builtScene.spotHandles) {
      const st = spotStates[spotId];
      const searched = Boolean(st?.searched);
      const isGuided = spotId === guidedTargetSpotId;
      const isExit = Boolean(handle.spot.isExit);

      let mode: LabelBadgeMode = 'locked';
      if (isExit) {
        mode = hasKey ? 'exitReady' : 'exitLocked';
      } else if (searched) {
        mode = 'solved';
      } else if (isGuided) {
        mode = 'guided';
      }

      const key = `${mode}|${lang}`;
      if (handle.currentBadgeKey !== key) {
        handle.currentBadgeKey = key;
        drawSpotBadgeTexture(
          handle.labelCanvas,
          lang === 'ar' ? handle.spot.titleAr : handle.spot.title,
          mode,
          lang
        );
        handle.labelTexture.needsUpdate = true;
      }

      if (mode === 'solved') {
        handle.beaconMat.color.setHex(0x34d399);
        handle.beaconMat.emissive.setHex(0x10b981);
        handle.beaconMat.emissiveIntensity = 0.75;
        handle.haloMat.color.setHex(0x34d399);
        handle.haloMat.opacity = 0.35;
      } else if (mode === 'guided' || mode === 'exitReady') {
        handle.beaconMat.color.setHex(0xfef08a);
        handle.beaconMat.emissive.setHex(0xf59e0b);
        handle.beaconMat.emissiveIntensity = 1.45;
        handle.haloMat.color.setHex(0xfbbf24);
        handle.haloMat.opacity = 0.72;
      } else if (mode === 'exitLocked') {
        handle.beaconMat.color.setHex(0x64748b);
        handle.beaconMat.emissive.setHex(0x334155);
        handle.beaconMat.emissiveIntensity = 0.4;
        handle.haloMat.color.setHex(0x475569);
        handle.haloMat.opacity = 0.25;
      } else {
        handle.beaconMat.color.setHex(vis.palette.accentHex);
        handle.beaconMat.emissive.setHex(vis.palette.accentHex);
        handle.beaconMat.emissiveIntensity = this.stage === 1 ? 0.85 : 0.42;
        handle.haloMat.color.setHex(vis.palette.accentHex);
        handle.haloMat.opacity = this.stage === 1 ? 0.35 : 0.16;
      }

      if (handle.animatedPart) {
        if (handle.spot.kind === 'chest') {
          handle.animatedPart.rotation.x = searched ? -0.68 : 0;
        } else if (handle.spot.kind === 'door') {
          handle.animatedPart.rotation.y = searched ? -0.58 : 0;
        }
      }
    }
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (this.paused) return;
    const lower = e.key.toLowerCase();
    if (
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowRight' ||
      lower === 'w' ||
      lower === 'a' ||
      lower === 's' ||
      lower === 'd'
    ) {
      e.preventDefault();
      this.autoWalkTarget = null;
      this.pressedKeys.add(e.key);
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (this.lastNearbySpotId) {
        e.preventDefault();
        this.callbacks.onActivateSpot(this.lastNearbySpotId);
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.pressedKeys.delete(e.key);
    this.pressedKeys.delete(e.key.toLowerCase());
    this.pressedKeys.delete(e.key.toUpperCase());
  }

  private handleBlur() {
    this.pressedKeys.clear();
    this.dpad = { turn: 0, move: 0 };
    this.dragging = false;
  }

  private handlePointerDown(e: PointerEvent) {
    if (this.paused) return;
    this.dragging = true;
    this.dragMoved = false;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.renderer.domElement.style.cursor = 'grabbing';
  }

  private handlePointerMove(e: PointerEvent) {
    if (!this.dragging || this.paused) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 6) {
      this.dragMoved = true;
      this.autoWalkTarget = null;
    }

    this.targetYaw -= dx * 0.0052;
    this.targetPitch = THREE.MathUtils.clamp(
      this.targetPitch - dy * 0.0032,
      -0.42,
      0.32
    );
  }

  private handlePointerUp(e: PointerEvent) {
    if (!this.dragging) return;
    this.dragging = false;
    this.renderer.domElement.style.cursor = 'grab';

    if (!this.dragMoved && !this.paused) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.builtScene.interactiveMeshes,
        false
      );
      if (hits.length > 0) {
        const spotId = hits[0].object.userData.spotId as string | undefined;
        if (spotId) {
          const spot = this.spots.find((s) => s.id === spotId);
          if (spot) {
            const dist = Math.hypot(this.posX - spot.worldX, this.posZ - spot.worldZ);
            if (dist <= INTERACT_DISTANCE + 0.6) {
              this.callbacks.onActivateSpot(spot.id);
            } else {
              this.walkToSpot(spot.id, true);
            }
          }
        }
      }
    }
  }

  private applyCameraPose(bobOffset: number) {
    this.camera.position.set(this.posX, EYE_HEIGHT + bobOffset, this.posZ);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (sync) {
        const check = () => {
          if (this.disposed) {
            gl.deleteSync(sync);
            return;
          }
          const res = gl.clientWaitSync(sync, 0, 0);
          if (res === gl.TIMEOUT_EXPIRED) {
            this.syncTimerId = window.setTimeout(check, 4);
            return;
          }
          gl.deleteSync(sync);
          this.syncTimerId = window.setTimeout(cb, 70);
        };
        this.syncTimerId = window.setTimeout(check, 4);
        return;
      }
    }
    this.syncTimerId = window.setTimeout(cb, 80);
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.tick());
  }

  private tick() {
    if (this.disposed) return;

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    const elapsed = now * 0.001;

    if (!this.paused) {
      let turnInput = this.dpad.turn;
      let moveInput = this.dpad.move;

      const keys = this.pressedKeys;
      if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) turnInput += 1;
      if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) turnInput -= 1;
      if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) moveInput += 1;
      if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) moveInput -= 1;

      if (turnInput !== 0) {
        this.targetYaw += turnInput * 2.15 * dt;
      }

      if (moveInput === 0 && turnInput === 0 && this.autoWalkTarget) {
        const spot = this.autoWalkTarget.spot;
        const dx = spot.worldX - this.posX;
        const dz = spot.worldZ - this.posZ;
        const dist = Math.hypot(dx, dz);

        const desiredYaw = Math.atan2(-dx, -dz);
        let diff = desiredYaw - this.targetYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.targetYaw += diff * Math.min(1, dt * 7);

        if (dist <= spot.collisionRadius + 1.55) {
          const openIt = this.autoWalkTarget.openOnArrive;
          this.autoWalkTarget = null;
          if (openIt) {
            this.callbacks.onActivateSpot(spot.id);
          }
        } else {
          moveInput = 1;
        }
      }

      this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 14);
      this.pitch += (this.targetPitch - this.pitch) * Math.min(1, dt * 14);

      let bob = 0;
      if (moveInput !== 0) {
        const speed = 4.6;
        const fwdX = -Math.sin(this.yaw);
        const fwdZ = -Math.cos(this.yaw);
        this.posX += fwdX * moveInput * speed * dt;
        this.posZ += fwdZ * moveInput * speed * dt;

        this.posX = THREE.MathUtils.clamp(this.posX, -ROOM_HALF_LIMIT, ROOM_HALF_LIMIT);
        this.posZ = THREE.MathUtils.clamp(this.posZ, -ROOM_HALF_LIMIT, ROOM_HALF_LIMIT);

        // Collision push-out against props
        for (const spot of this.spots) {
          const minDist = spot.collisionRadius + PLAYER_RADIUS;
          const dx = this.posX - spot.worldX;
          const dz = this.posZ - spot.worldZ;
          const d = Math.hypot(dx, dz);
          if (d < minDist && d > 0.0001) {
            const push = (minDist - d) / d;
            this.posX += dx * push;
            this.posZ += dz * push;
          }
        }

        // Collision push-out against interior stone pillars (Stages 2 & 3)
        for (const pillar of this.builtScene.pillarColliders) {
          const minDist = pillar.r + PLAYER_RADIUS;
          const dx = this.posX - pillar.x;
          const dz = this.posZ - pillar.z;
          const d = Math.hypot(dx, dz);
          if (d < minDist && d > 0.0001) {
            const push = (minDist - d) / d;
            this.posX += dx * push;
            this.posZ += dz * push;
          }
        }

        this.walkPhase += dt * 11;
        bob = Math.sin(this.walkPhase) * 0.032;
      }

      this.applyCameraPose(bob);

      if (now - this.lastPoseNotify > 40) {
        this.lastPoseNotify = now;
        this.callbacks.onPoseUpdate(this.posX, this.posZ, this.yaw);
      }

      this.tmpDir.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      let bestSpotId: string | null = null;
      let bestScore = Infinity;

      for (const spot of this.spots) {
        const dx = spot.worldX - this.posX;
        const dz = spot.worldZ - this.posZ;
        const dist = Math.hypot(dx, dz);
        if (dist <= INTERACT_DISTANCE) {
          this.tmpSpotVec.set(dx / (dist || 1), 0, dz / (dist || 1));
          const dot = this.tmpDir.dot(this.tmpSpotVec);
          if (dot > 0.32 || dist < 2.2) {
            const score = dist - dot * 1.4;
            if (score < bestScore) {
              bestScore = score;
              bestSpotId = spot.id;
            }
          }
        }
      }

      if (bestSpotId !== this.lastNearbySpotId) {
        this.lastNearbySpotId = bestSpotId;
        this.callbacks.onNearbySpotChange(bestSpotId);
      }
    }

    // Animate props, flickering light cues, and flashlight-reveal label visibility in dark Stages 2 & 3
    this.tmpDir.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const revealElapsed = this.activeOpenReveal
      ? (now - this.activeOpenReveal.startTime) / 1000
      : 0;
    if (this.activeOpenReveal && revealElapsed > 1.2) {
      this.activeOpenReveal = null;
    }

    for (const [spotId, handle] of this.builtScene.spotHandles) {
      const isGuided = spotId === this.guidedTargetSpotId;
      const isOpeningNow = this.activeOpenReveal?.spotId === spotId;
      const st = this.spotStates[spotId];
      const searched = Boolean(st?.searched);

      handle.beaconMesh.rotation.y = elapsed * (isOpeningNow ? 7.5 : isGuided ? 2.4 : 1.1);
      handle.beaconMesh.position.y += Math.sin(elapsed * 3.2 + handle.spot.worldX) * 0.0018;

      // Subtle atmospheric light flicker on lamps, alcoves, mirrors
      if (handle.localLight && !searched) {
        handle.localLight.intensity =
          (handle.spot.kind === 'lamp' ? 7.5 : 5.0) +
          Math.sin(elapsed * 4.5 + handle.spot.worldZ) * 0.85;
      }

      // Stage 2 & Stage 3 mystery reveal: badges stay hidden in dark until aimed at with flashlight or nearby!
      if (this.stage === 1 || searched || handle.spot.isExit) {
        handle.labelMaterial.opacity = 1;
      } else {
        const dx = handle.spot.worldX - this.posX;
        const dz = handle.spot.worldZ - this.posZ;
        const dist = Math.hypot(dx, dz);
        this.tmpSpotVec.set(dx / (dist || 1), 0, dz / (dist || 1));
        const dot = this.tmpDir.dot(this.tmpSpotVec);
        const revealDist = this.stage === 2 ? 5.6 : 4.3;
        const isLitByFlashlight = dist < revealDist && dot > 0.72;
        const isVeryClose = dist < 2.9;
        const targetOpacity = isLitByFlashlight || isVeryClose ? 1 : this.stage === 2 ? 0.14 : 0.04;
        handle.labelMaterial.opacity += (targetOpacity - handle.labelMaterial.opacity) * 0.15;
      }

      if (handle.animatedPart) {
        if (isOpeningNow) {
          const t = Math.min(1, revealElapsed / 0.36);
          if (handle.spot.kind === 'safe') {
            handle.animatedPart.rotation.z = t * Math.PI * 1.5;
          } else if (handle.spot.kind === 'chest') {
            handle.animatedPart.rotation.x = -0.68 * t;
          } else if (handle.spot.kind === 'door') {
            handle.animatedPart.rotation.y = -0.58 * t;
          } else if (handle.spot.kind === 'bookshelf') {
            handle.animatedPart.position.z = 0.02 + 0.14 * t;
          } else if (handle.spot.kind === 'cabinet') {
            handle.animatedPart.position.z = 0.36 + 0.1 * t;
          } else {
            handle.animatedPart.rotation.y += 0.14;
          }
        } else if (handle.spot.kind === 'clock') {
          // Continuous realistic swinging grandfather pendulum
          handle.animatedPart.rotation.z = Math.sin(elapsed * 2.4) * 0.14;
        } else if (handle.spot.kind === 'globe' || handle.spot.kind === 'pedestal' || handle.spot.kind === 'exit') {
          handle.animatedPart.rotation.y =
            elapsed * (handle.spot.kind === 'exit' && this.hasKey ? 1.8 : 0.75);
        }
      }
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.scheduleNextFrame());
    } else {
      this.scheduleNextFrame();
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.clearTimeout(this.syncTimerId);

    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('blur', this.onBlurBound);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointermove', this.onPointerMoveBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);

    for (const item of this.builtScene.disposeables) {
      item.dispose();
    }
    this.envRT.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
