import * as THREE from 'three';
import { RoomThemeId, StageLevel, UiLanguage } from '../types/game';

export interface ThemePalette {
  wallBase: string;
  wallAccent: string;
  floorA: string;
  floorB: string;
  trimColor: number;
  woodColor: number;
  metalColor: number;
  accentHex: number;
  fogColor: number;
  hemiSky: number;
  hemiGround: number;
  ceilingColor: number;
}

export const THEME_PALETTES: Record<RoomThemeId, ThemePalette> = {
  archive: {
    wallBase: '#27201a',
    wallAccent: '#3d3024',
    floorA: '#3a291c',
    floorB: '#2b1e14',
    trimColor: 0xc9963b,
    woodColor: 0x5c3c24,
    metalColor: 0x9e7d3c,
    accentHex: 0xf59e0b,
    fogColor: 0x110d09,
    hemiSky: 0xffe4b5,
    hemiGround: 0x241910,
    ceilingColor: 0x16120e,
  },
  lab: {
    wallBase: '#182930',
    wallAccent: '#233b45',
    floorA: '#1d2d35',
    floorB: '#162329',
    trimColor: 0x2dd4bf,
    woodColor: 0x334155,
    metalColor: 0x64748b,
    accentHex: 0x10b981,
    fogColor: 0x0b1419,
    hemiSky: 0xcffafe,
    hemiGround: 0x122026,
    ceilingColor: 0x101a21,
  },
  library: {
    wallBase: '#1c2233',
    wallAccent: '#2c334d',
    floorA: '#4a2f1d',
    floorB: '#382214',
    trimColor: 0x38bdf8,
    woodColor: 0x5d351e,
    metalColor: 0xb68d40,
    accentHex: 0x38bdf8,
    fogColor: 0x0b0f19,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x1e1510,
    ceilingColor: 0x111521,
  },
  atrium: {
    wallBase: '#26232c',
    wallAccent: '#3c3645',
    floorA: '#c9bfae',
    floorB: '#2a2832',
    trimColor: 0xfbbf24,
    woodColor: 0x57483a,
    metalColor: 0xd4a437,
    accentHex: 0xfbbf24,
    fogColor: 0x100e14,
    hemiSky: 0xfef3c7,
    hemiGround: 0x242018,
    ceilingColor: 0x16131c,
  },
};

export function getStageVisualConfig(themeId: RoomThemeId, stage: StageLevel) {
  const base = THEME_PALETTES[themeId];
  if (stage === 1) {
    return {
      palette: base,
      fogDensity: 0.025,
      ambientIntensity: 0.65,
      chandelierIntensity: 13,
      flashlightIntensity: 16,
      flashlightAngle: Math.PI / 4.8,
      envIntensity: 0.58,
      darkLabelMode: 'visible' as const,
    };
  }
  if (stage === 2) {
    return {
      palette: {
        ...base,
        wallBase: '#171821',
        wallAccent: '#222533',
        floorA: '#221c18',
        floorB: '#161311',
        fogColor: 0x07090f,
      },
      fogDensity: 0.052,
      ambientIntensity: 0.24,
      chandelierIntensity: 5.5,
      flashlightIntensity: 32,
      flashlightAngle: Math.PI / 5.4,
      envIntensity: 0.28,
      darkLabelMode: 'flashlight' as const,
    };
  }
  // Stage 3: Deep Sanctum
  return {
    palette: {
      ...base,
      wallBase: '#120f17',
      wallAccent: '#1e1726',
      floorA: '#17141d',
      floorB: '#0f0d14',
      fogColor: 0x040408,
    },
    fogDensity: 0.072,
    ambientIntensity: 0.14,
    chandelierIntensity: 3.2,
    flashlightIntensity: 40,
    flashlightAngle: Math.PI / 6.2,
    envIntensity: 0.18,
    darkLabelMode: 'hidden' as const,
  };
}

export function createFloorTexture(
  themeId: RoomThemeId,
  stage: StageLevel,
  maxAniso: number
): THREE.CanvasTexture {
  const { palette } = getStageVisualConfig(themeId, stage);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = palette.floorA;
  ctx.fillRect(0, 0, 512, 512);

  if (stage === 3 || themeId === 'atrium' || themeId === 'lab') {
    const size = stage === 3 ? 64 : 128;
    const count = 512 / size;
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? palette.floorA : palette.floorB;
        ctx.fillRect(x * size, y * size, size, size);
        ctx.strokeStyle = stage === 3 ? 'rgba(245,158,11,0.14)' : 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x * size, y * size, size, size);
      }
    }
  } else {
    const plankH = 64;
    for (let row = 0; row < 8; row++) {
      ctx.fillStyle = row % 2 === 0 ? palette.floorA : palette.floorB;
      ctx.fillRect(0, row * plankH, 512, plankH);
      ctx.strokeStyle = 'rgba(0,0,0,0.52)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, row * plankH);
      ctx.lineTo(512, row * plankH);
      ctx.stroke();

      const splitX = (row % 2 === 0 ? 180 : 340) + ((row * 31) % 60);
      ctx.beginPath();
      ctx.moveTo(splitX, row * plankH);
      ctx.lineTo(splitX, (row + 1) * plankH);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.035)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 5; g++) {
        const gy = row * plankH + 10 + g * 11;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(512, gy);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createWallTexture(
  themeId: RoomThemeId,
  stage: StageLevel,
  maxAniso: number
): THREE.CanvasTexture {
  const { palette } = getStageVisualConfig(themeId, stage);
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = palette.wallBase;
  ctx.fillRect(0, 0, 512, 512);

  if (stage === 3) {
    // Deep Sanctum carved stone block masonry
    const rowH = 64;
    for (let r = 0; r < 8; r++) {
      const offset = (r % 2) * 64;
      for (let c = -1; c < 5; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? palette.wallBase : palette.wallAccent;
        ctx.fillRect(c * 128 + offset, r * rowH, 124, rowH - 4);
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 3;
        ctx.strokeRect(c * 128 + offset, r * rowH, 124, rowH - 4);
      }
    }
  } else {
    // Molded wainscoting panels
    ctx.fillStyle = palette.wallAccent;
    for (let i = 0; i < 4; i++) {
      const x = 18 + i * 124;
      ctx.fillRect(x, 36, 98, 280);
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, 36, 98, 280);
    }

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(0, 344, 512, 168);
    ctx.fillStyle =
      stage === 2
        ? 'rgba(148, 163, 184, 0.22)'
        : themeId === 'lab'
          ? 'rgba(45, 212, 191, 0.28)'
          : 'rgba(245, 158, 11, 0.32)';
    ctx.fillRect(0, 340, 512, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

export function createClockFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f3ebd8';
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hands pointing mysteriously near 11:15
  ctx.strokeStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(100, 72);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(192, 148);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMirrorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 384);
  grad.addColorStop(0, '#1e293b');
  grad.addColorStop(0.45, '#475569');
  grad.addColorStop(0.55, '#94a3b8');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle mysterious runes etched in mist
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(128, 192, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(128, 118);
  ctx.lineTo(128, 266);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGlobeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#142a3d';
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(212, 164, 55, 0.55)';
  ctx.lineWidth = 2;
  for (let y = 16; y < 128; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 16; x < 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
  for (let s = 0; s < 16; s++) {
    ctx.beginPath();
    ctx.arc((s * 43 + 17) % 256, (s * 29 + 11) % 128, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createConsoleScreenTexture(themeId: RoomThemeId): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07131a';
  ctx.fillRect(0, 0, 256, 128);

  const glowColor = themeId === 'lab' ? '#34d399' : '#38bdf8';
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.beginPath();
  ctx.moveTo(20, 68);
  for (let x = 20; x <= 236; x += 12) {
    const y = 68 + Math.sin(x * 0.14) * 26;
    ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = glowColor;
  ctx.font = 'bold 16px monospace';
  ctx.fillText('NAFS SYSTEM', 22, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type LabelBadgeMode = 'locked' | 'guided' | 'solved' | 'exitLocked' | 'exitReady';

export function drawSpotBadgeTexture(
  canvas: HTMLCanvasElement,
  title: string,
  mode: LabelBadgeMode,
  lang: UiLanguage
): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const styles: Record<
    LabelBadgeMode,
    { bg: string; border: string; tagBg: string; tagText: string; tag: string }
  > = {
    locked: {
      bg: 'rgba(13, 20, 34, 0.9)',
      border: '#94a3b8',
      tagBg: '#1e293b',
      tagText: '#e2e8f0',
      tag: lang === 'ar' ? 'مغلق' : 'LOCKED',
    },
    guided: {
      bg: 'rgba(20, 28, 46, 0.95)',
      border: '#fbbf24',
      tagBg: '#f59e0b',
      tagText: '#0b101b',
      tag: lang === 'ar' ? 'مضيء' : 'CLUE LIGHT',
    },
    solved: {
      bg: 'rgba(10, 34, 28, 0.92)',
      border: '#34d399',
      tagBg: '#10b981',
      tagText: '#042f2e',
      tag: lang === 'ar' ? 'تم الحل ✓' : 'SOLVED ✓',
    },
    exitLocked: {
      bg: 'rgba(22, 16, 26, 0.92)',
      border: '#64748b',
      tagBg: '#334155',
      tagText: '#cbd5e1',
      tag: lang === 'ar' ? 'تحتاج كل الأسئلة' : 'NEEDS ALL 7',
    },
    exitReady: {
      bg: 'rgba(38, 26, 6, 0.95)',
      border: '#fde047',
      tagBg: '#fbbf24',
      tagText: '#0b101b',
      tag: lang === 'ar' ? 'افتح البوابة!' : 'UNLOCK EXIT!',
    },
  };

  const st = styles[mode];

  const r = 20;
  ctx.fillStyle = st.bg;
  ctx.strokeStyle = st.border;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = st.tagBg;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 115, 22, 230, 38, 12);
  ctx.fill();

  ctx.fillStyle = st.tagText;
  ctx.font = 'bold 24px "IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(st.tag, w / 2, 42);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 31px "IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, w / 2, 102, w - 48);
}
