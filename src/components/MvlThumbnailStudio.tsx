import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  Download,
  FlipHorizontal2,
  ImagePlus,
  Layers,
  Lock,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react';
import { DRAEVEN_LOGO_URL } from '../data/draevenData';
import { useSound } from '../audio/SoundContext';
import { hexToRgba, shiftHex } from '../utils/colorUtils';

type MvlTemplateId = 'sanctum-studio' | 'sovereign-poster' | 'arcane-chrome';
type MvlSizeId = '16:9' | '9:16' | '3:4' | '1:1' | '4:3';

interface MvlSizeSpec {
  id: MvlSizeId;
  shortLabel: string;
  platformHint: string;
  width: number;
  height: number;
  aspectClass: string;
}

interface MvlColorTheme {
  id: string;
  name: string;
  bgDark: string;
  accent: string;
  accentDeep: string;
  surfaceLight: string;
  surfaceInk: string;
  metalLight: string;
  metalDark: string;
  badgeBg: string;
}

const MVL_SIZES: MvlSizeSpec[] = [
  {
    id: '16:9',
    shortLabel: 'YouTube (16:9)',
    platformHint: '1920×1080',
    width: 1920,
    height: 1080,
    aspectClass: 'aspect-video',
  },
  {
    id: '9:16',
    shortLabel: 'TikTok / Reels (9:16)',
    platformHint: '1080×1920',
    width: 1080,
    height: 1920,
    aspectClass: 'aspect-[9/16]',
  },
  {
    id: '3:4',
    shortLabel: 'TikTok Foto / Feed (3:4)',
    platformHint: '1200×1600',
    width: 1200,
    height: 1600,
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: '1:1',
    shortLabel: 'Square Cover (1:1)',
    platformHint: '1440×1440',
    width: 1440,
    height: 1440,
    aspectClass: 'aspect-square',
  },
  {
    id: '4:3',
    shortLabel: 'Classic (4:3)',
    platformHint: '1600×1200',
    width: 1600,
    height: 1200,
    aspectClass: 'aspect-[4/3]',
  },
];

const MVL_COLOR_THEMES: MvlColorTheme[] = [
  {
    id: 'draeven-emerald',
    name: "Draeven's Emerald",
    bgDark: '#060B08',
    accent: '#2A7A53',
    accentDeep: '#0D3321',
    surfaceLight: '#E9F2EC',
    surfaceInk: '#091F14',
    metalLight: '#F3FAF6',
    metalDark: '#5EB388',
    badgeBg: '#1D563A',
  },
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet',
    bgDark: '#0A0405',
    accent: '#B91C1C',
    accentDeep: '#4C080B',
    surfaceLight: '#F4EAE4',
    surfaceInk: '#240708',
    metalLight: '#FFFFFF',
    metalDark: '#D15B5B',
    badgeBg: '#7F1D1D',
  },
  {
    id: 'chrome-obsidian',
    name: 'Chrome Obsidian',
    bgDark: '#060708',
    accent: '#9CA3AF',
    accentDeep: '#18181B',
    surfaceLight: '#F4F4F5',
    surfaceInk: '#111113',
    metalLight: '#FFFFFF',
    metalDark: '#71717A',
    badgeBg: '#27272A',
  },
  {
    id: 'midnight-sapphire',
    name: 'Midnight Sapphire',
    bgDark: '#050814',
    accent: '#2563EB',
    accentDeep: '#112254',
    surfaceLight: '#EBF0FA',
    surfaceInk: '#0B163B',
    metalLight: '#FFFFFF',
    metalDark: '#6094F6',
    badgeBg: '#1E3A8A',
  },
  {
    id: 'astral-gold',
    name: 'Astral Gold',
    bgDark: '#0A0805',
    accent: '#D97706',
    accentDeep: '#452807',
    surfaceLight: '#F7EFE1',
    surfaceInk: '#291804',
    metalLight: '#FFFDF5',
    metalDark: '#D99B43',
    badgeBg: '#78350F',
  },
];

const BUILTIN_DISPLAY_FONTS = [
  { label: 'Luxury Editorial (Cormorant)', family: '"Cormorant Garamond", Georgia, serif' },
  { label: 'Condensed Poster (Impact)', family: 'Impact, "Arial Narrow", sans-serif' },
  { label: 'Bold Modern (Arial Black)', family: '"Arial Black", Gadget, sans-serif' },
  { label: 'Clean Sans (Plus Jakarta)', family: '"Plus Jakarta Sans", sans-serif' },
  { label: 'Tech Mono (JetBrains)', family: '"JetBrains Mono", monospace' },
];

const BUILTIN_SCRIPT_FONTS = [
  { label: 'Cormorant Italic Elegan', family: '"Cormorant Garamond", Georgia, serif' },
  { label: 'Signature Script', family: '"Brush Script MT", "Segoe Script", cursive' },
  { label: 'Georgia Editorial Italic', family: 'Georgia, "Times New Roman", serif' },
];

function applyHdSharpen(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strengthPct: number
) {
  if (strengthPct <= 0 || width < 4 || height < 4) return;
  const k = (strengthPct / 100) * 0.58;
  const srcData = ctx.getImageData(0, 0, width, height);
  const src = srcData.data;
  const outData = ctx.createImageData(width, height);
  const dst = outData.data;
  dst.set(src);

  const centerWeight = 1 + 4 * k;
  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = (row + x) * 4;
      const top = idx - width * 4;
      const bottom = idx + width * 4;
      const left = idx - 4;
      const right = idx + 4;
      for (let c = 0; c < 3; c++) {
        const val =
          src[idx + c] * centerWeight -
          k * (src[top + c] + src[bottom + c] + src[left + c] + src[right + c]);
        dst[idx + c] = val < 0 ? 0 : val > 255 ? 255 : val;
      }
      dst[idx + 3] = src[idx + 3];
    }
  }
  ctx.putImageData(outData, 0, 0);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawPhotoCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  zoomPct: number,
  offsetXPct: number,
  offsetYPct: number,
  flipX: boolean,
  grade: {
    brightness: number;
    contrast: number;
    saturation: number;
    warmth: number;
    hdSharpen: number;
    mono: boolean;
  },
  featherSides?: { left?: number; right?: number; bottom?: number; top?: number }
) {
  const off = document.createElement('canvas');
  const rw = Math.max(2, Math.round(bw));
  const rh = Math.max(2, Math.round(bh));
  off.width = rw;
  off.height = rh;
  const octx = off.getContext('2d');
  if (!octx) return;

  const iw = img.naturalWidth || 1000;
  const ih = img.naturalHeight || 1000;
  const coverScale = Math.max(rw / iw, rh / ih);
  const zoom = Math.max(1, zoomPct / 100);
  const dw = iw * coverScale * zoom;
  const dh = ih * coverScale * zoom;

  const maxPanX = Math.max(0, (dw - rw) / 2);
  const maxPanY = Math.max(0, (dh - rh) / 2);
  const dx = (rw - dw) / 2 + (offsetXPct / 100) * maxPanX;
  const dy = (rh - dh) / 2 + (offsetYPct / 100) * maxPanY;

  const sep = grade.warmth > 0 ? grade.warmth * 0.5 : 0;
  const hue = grade.warmth < 0 ? grade.warmth * 0.45 : 0;
  const sat = grade.mono ? 0 : grade.saturation;

  octx.save();
  octx.filter = `brightness(${grade.brightness}%) contrast(${grade.contrast}%) saturate(${sat}%) sepia(${sep}%) hue-rotate(${hue}deg)`;
  if (flipX) {
    octx.translate(rw, 0);
    octx.scale(-1, 1);
    octx.drawImage(img, rw - dx - dw, dy, dw, dh);
  } else {
    octx.drawImage(img, dx, dy, dw, dh);
  }
  octx.restore();

  if (grade.hdSharpen > 0) {
    applyHdSharpen(octx, rw, rh, grade.hdSharpen);
  }

  if (featherSides) {
    octx.save();
    octx.globalCompositeOperation = 'destination-in';
    if (featherSides.left || featherSides.right) {
      const l = featherSides.left ?? 0;
      const r = featherSides.right ?? 0;
      const hGrad = octx.createLinearGradient(0, 0, rw, 0);
      hGrad.addColorStop(0, l > 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
      if (l > 0) hGrad.addColorStop(Math.min(0.45, l), 'rgba(0,0,0,1)');
      if (r > 0) hGrad.addColorStop(Math.max(0.55, 1 - r), 'rgba(0,0,0,1)');
      hGrad.addColorStop(1, r > 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
      octx.fillStyle = hGrad;
      octx.fillRect(0, 0, rw, rh);
    }
    if (featherSides.top || featherSides.bottom) {
      const t = featherSides.top ?? 0;
      const b = featherSides.bottom ?? 0;
      const vGrad = octx.createLinearGradient(0, 0, 0, rh);
      vGrad.addColorStop(0, t > 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
      if (t > 0) vGrad.addColorStop(Math.min(0.4, t), 'rgba(0,0,0,1)');
      if (b > 0) vGrad.addColorStop(Math.max(0.5, 1 - b), 'rgba(0,0,0,1)');
      vGrad.addColorStop(1, b > 0 ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
      octx.fillStyle = vGrad;
      octx.fillRect(0, 0, rw, rh);
    }
    octx.restore();
  }

  ctx.drawImage(off, bx, by, bw, bh);
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color = '#FFFFFF'
) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.15);
  glow.addColorStop(0, 'rgba(255,255,255,0.75)');
  glow.addColorStop(0.4, 'rgba(255,255,255,0.22)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.14, -radius * 0.14, radius, 0);
  ctx.quadraticCurveTo(radius * 0.14, radius * 0.14, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.14, radius * 0.14, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.14, -radius * 0.14, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawArcaneMandalaRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha = 0.28
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rotating diamond frame
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = Math.cos(a) * (r * 0.78);
    const y1 = Math.sin(a) * (r * 0.78);
    const x2 = Math.cos(a) * r;
    const y2 = Math.sin(a) * r;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();
  ctx.restore();
}

function drawGridTexture(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  densityPct: number,
  accent: string
) {
  if (densityPct <= 0) return;
  const alpha = densityPct / 100;
  ctx.save();
  ctx.strokeStyle = hexToRgba('#FFFFFF', alpha * 0.1);
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = 0; x <= W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.fillStyle = hexToRgba(accent, alpha * 0.35);
  for (let x = 24; x < W; x += 28) {
    for (let y = 24; y < H; y += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawAudioSpectrum(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  maxH: number,
  barsCount: number,
  color: string
) {
  ctx.save();
  const barW = Math.max(4, (w / barsCount) * 0.56);
  const gap = w / barsCount;
  for (let i = 0; i < barsCount; i++) {
    const wave = Math.sin(i * 0.55) * 0.4 + Math.cos(i * 1.15) * 0.3 + 0.5;
    const bh = Math.max(8, maxH * Math.min(1, Math.max(0.2, wave)));
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : color;
    drawRoundedRectPath(ctx, x + i * gap, y + (maxH - bh) / 2, barW, bh, barW / 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStudioCondenserMic(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  accent: string,
  light: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  ctx.scale(scale, scale);

  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 22;

  // Stand arm
  ctx.strokeStyle = light;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(0, 145);
  ctx.stroke();

  // Base plate
  ctx.fillStyle = accent;
  drawRoundedRectPath(ctx, -44, 142, 88, 16, 8);
  ctx.fill();

  // Shockmount Ring
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 22, 46, -0.3, Math.PI + 0.3);
  ctx.stroke();

  // Mic Body
  ctx.fillStyle = '#18181B';
  drawRoundedRectPath(ctx, -28, -56, 56, 114, 24);
  ctx.fill();
  ctx.strokeStyle = light;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Mic Mesh Top
  ctx.fillStyle = accent;
  drawRoundedRectPath(ctx, -26, -54, 52, 52, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.5;
  for (let gy = -42; gy <= -12; gy += 8) {
    ctx.beginPath();
    ctx.moveTo(-18, gy);
    ctx.lineTo(18, gy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVinylArtworkDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  accent: string
) {
  ctx.save();
  const vGrad = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
  vGrad.addColorStop(0, '#18181B');
  vGrad.addColorStop(0.75, '#09090B');
  vGrad.addColorStop(1, '#27272A');
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  for (let gr = r * 0.4; gr < r * 0.94; gr += 7) {
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, gr, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090B';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCleanCornerFold(
  ctx: CanvasRenderingContext2D,
  W: number,
  foldPx: number,
  paperColor: string
) {
  const f = foldPx;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W - f * 1.15, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, f * 0.92);
  ctx.closePath();
  ctx.fillStyle = '#040505';
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = -12;
  ctx.shadowOffsetY = 12;
  ctx.beginPath();
  ctx.moveTo(W - f * 1.15, 0);
  ctx.quadraticCurveTo(W - f * 0.6, f * 0.42, W - f * 0.42, f * 0.72);
  ctx.lineTo(W, f * 0.92);
  ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(W - f * 1.15, 0);
  ctx.quadraticCurveTo(W - f * 0.6, f * 0.42, W - f * 0.42, f * 0.72);
  ctx.quadraticCurveTo(W - f * 0.24, f * 0.65, W, f * 0.92);
  ctx.quadraticCurveTo(W - f * 0.54, f * 0.36, W - f * 1.15, 0);
  ctx.closePath();

  const pg = ctx.createLinearGradient(W - f * 0.9, f * 0.12, W - f * 0.15, f * 0.75);
  pg.addColorStop(0, shiftHex(paperColor, -42));
  pg.addColorStop(0.5, paperColor);
  pg.addColorStop(0.75, '#FFFFFF');
  pg.addColorStop(1, shiftHex(paperColor, -55));
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore();
}

export function MvlThumbnailStudio() {
  const { playClick, playLock } = useSound();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const photo1InputRef = useRef<HTMLInputElement | null>(null);
  const photo2InputRef = useRef<HTMLInputElement | null>(null);
  const fontInputRef = useRef<HTMLInputElement | null>(null);
  const scriptFontInputRef = useRef<HTMLInputElement | null>(null);

  const [templateId, setTemplateId] = useState<MvlTemplateId>('sanctum-studio');
  const [sizeId, setSizeId] = useState<MvlSizeId>('16:9');
  const [themeId, setThemeId] = useState<string>('draeven-emerald');
  const [theme, setTheme] = useState<MvlColorTheme>(MVL_COLOR_THEMES[0]);

  // 100% Original DRAEVEN'S Default Copy (Zero third-party template phrases)
  const [editionLabel, setEditionLabel] = useState('DRAEVEN RVN PROJECT');
  const [unitBadge, setUnitBadge] = useState('UNIT COVER · MVL');
  const [headline1, setHeadline1] = useState('BEYOND');
  const [headline2, setHeadline2] = useState('REALITY');
  const [scriptName, setScriptName] = useState('Shadow Resonance');
  const [verticalTag, setVerticalTag] = useState('RESONANCE');
  const [roleTagsText, setRoleTagsText] = useState('MAIN VOCAL, HARMONY, VISUAL');
  const [mvBoxLabel, setMvBoxLabel] = useState('STAGE VISUAL');
  const [mvBoxSub, setMvBoxSub] = useState('RVN Audio Release');
  const [quoteText, setQuoteText] = useState(
    'When every voice answers the midnight call,\nthe hidden gate beneath reality opens\nin full resonance.'
  );
  const [tiktokHandle, setTiktokHandle] = useState('@draevens_entertainment');
  const [youtubeHandle, setYoutubeHandle] = useState('@DRAEVENS_ENT');

  // Fonts & Imports
  const [displayFont, setDisplayFont] = useState(BUILTIN_DISPLAY_FONTS[0].family);
  const [scriptFont, setScriptFont] = useState(BUILTIN_SCRIPT_FONTS[0].family);
  const [importedDisplayFont, setImportedDisplayFont] = useState<string | null>(null);
  const [importedScriptFont, setImportedScriptFont] = useState<string | null>(null);
  const [fontTick, setFontTick] = useState(0);

  // Photos
  const [photo1Url, setPhoto1Url] = useState<string | null>(null);
  const [photo2Url, setPhoto2Url] = useState<string | null>(null);
  const [loadedPhoto1, setLoadedPhoto1] = useState<HTMLImageElement | null>(null);
  const [loadedPhoto2, setLoadedPhoto2] = useState<HTMLImageElement | null>(null);
  const [loadedLogo, setLoadedLogo] = useState<HTMLImageElement | null>(null);

  const [p1Zoom, setP1Zoom] = useState(105);
  const [p1X, setP1X] = useState(0);
  const [p1Y, setP1Y] = useState(0);
  const [p1Flip, setP1Flip] = useState(false);

  const [p2Zoom, setP2Zoom] = useState(105);
  const [p2X, setP2X] = useState(0);
  const [p2Y, setP2Y] = useState(0);
  const [transparentMvCutout, setTransparentMvCutout] = useState(false);

  // Color Grading & HD
  const [brightness, setBrightness] = useState(105);
  const [contrast, setContrast] = useState(112);
  const [saturation, setSaturation] = useState(108);
  const [warmth, setWarmth] = useState(2);
  const [hdSharpen, setHdSharpen] = useState(32);
  const [monoFilter, setMonoFilter] = useState(false);

  // Original Graphic Elements Toggles
  const [enableSparkles, setEnableSparkles] = useState(true);
  const [enableMandala, setEnableMandala] = useState(true);
  const [enablePageCurl, setEnablePageCurl] = useState(false);
  const [pageCurlSize, setPageCurlSize] = useState(95);
  const [gridDensity, setGridDensity] = useState(58);
  const [showStudioMic, setShowStudioMic] = useState(true);

  const [exportSuccess, setExportSuccess] = useState(false);
  const activeSize = MVL_SIZES.find((s) => s.id === sizeId) ?? MVL_SIZES[0];

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedLogo(img);
    img.src = DRAEVEN_LOGO_URL;
  }, []);

  useEffect(() => {
    if (!photo1Url) {
      setLoadedPhoto1(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedPhoto1(img);
    img.src = photo1Url;
  }, [photo1Url]);

  useEffect(() => {
    if (!photo2Url) {
      setLoadedPhoto2(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => setLoadedPhoto2(img);
    img.src = photo2Url;
  }, [photo2Url]);

  const handlePhotoUpload =
    (slot: 1 | 2) => (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      playClick();
      const url = URL.createObjectURL(file);
      if (slot === 1) {
        setPhoto1Url((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } else {
        setPhoto2Url((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      }
      e.target.value = '';
    };

  const handleFontUpload =
    (target: 'display' | 'script') => async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      playClick();
      try {
        const buf = await file.arrayBuffer();
        const familyId = `DraevenMvlFont_${target}_${Date.now()}`;
        const face = new FontFace(familyId, buf);
        await face.load();
        document.fonts.add(face);
        const cleanName = file.name.replace(/\.(ttf|otf|woff2?|TTF|OTF|WOFF2?)$/, '');
        if (target === 'display') {
          setDisplayFont(`"${familyId}", sans-serif`);
          setImportedDisplayFont(cleanName);
        } else {
          setScriptFont(`"${familyId}", serif`);
          setImportedScriptFont(cleanName);
        }
        setFontTick((t) => t + 1);
        playLock();
      } catch {
        // ignore invalid font
      }
      e.target.value = '';
    };

  const selectTemplate = (id: MvlTemplateId) => {
    playClick();
    setTemplateId(id);
    if (id === 'arcane-chrome') {
      setMonoFilter(true);
      setEnablePageCurl(false);
    } else if (id === 'sovereign-poster') {
      setMonoFilter(false);
      setEnablePageCurl(true);
    } else {
      setMonoFilter(false);
      setEnablePageCurl(false);
    }
  };

  const resetTemplateDefaults = () => {
    playClick();
    setEditionLabel('DRAEVEN RVN PROJECT');
    setUnitBadge('UNIT COVER · MVL');
    setHeadline1('BEYOND');
    setHeadline2('REALITY');
    setScriptName('Shadow Resonance');
    setVerticalTag('RESONANCE');
    setRoleTagsText('MAIN VOCAL, HARMONY, VISUAL');
    setMvBoxLabel('STAGE VISUAL');
    setMvBoxSub('RVN Audio Release');
    setP1Zoom(105);
    setP1X(0);
    setP1Y(0);
    setP2Zoom(105);
    setP2X(0);
    setP2Y(0);
    setBrightness(105);
    setContrast(112);
    setSaturation(108);
    setWarmth(2);
    setHdSharpen(32);
    setGridDensity(58);
    setEnableSparkles(true);
    setEnableMandala(true);
    setShowStudioMic(true);
    setTransparentMvCutout(false);
  };

  // RENDER ORIGINAL DRAEVEN MVL COMPOSITIONS (BOTH YOUTUBE 16:9 AND TIKTOK 9:16 RESPONSIVE!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = activeSize.width;
    const H = activeSize.height;
    canvas.width = W;
    canvas.height = H;
    const isPortrait = H > W;

    const grade = {
      brightness,
      contrast,
      saturation,
      warmth,
      hdSharpen,
      mono: monoFilter,
    };
    const insetImg = loadedPhoto2 ?? loadedPhoto1;
    ctx.clearRect(0, 0, W, H);

    // =========================================================================
    // LAYOUT 1: SANCTUM CONSOLE & VINYL (100% Original DRAEVEN Dark-Console UI)
    // =========================================================================
    if (templateId === 'sanctum-studio') {
      ctx.fillStyle = theme.bgDark;
      ctx.fillRect(0, 0, W, H);

      const glowBg = ctx.createRadialGradient(
        W * 0.5,
        H * (isPortrait ? 0.38 : 0.5),
        30,
        W * 0.5,
        H * (isPortrait ? 0.38 : 0.5),
        Math.max(W, H) * 0.6
      );
      glowBg.addColorStop(0, hexToRgba(theme.accent, 0.58));
      glowBg.addColorStop(0.55, hexToRgba(theme.accentDeep, 0.45));
      glowBg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowBg;
      ctx.fillRect(0, 0, W, H);

      drawGridTexture(ctx, W, H, gridDensity, theme.accent);

      if (enableMandala) {
        drawArcaneMandalaRing(
          ctx,
          isPortrait ? W * 0.5 : W * 0.49,
          isPortrait ? H * 0.36 : H * 0.5,
          Math.min(W, H) * 0.37,
          theme.accent,
          0.32
        );
      }

      // Top Editorial Dimension Header
      ctx.save();
      ctx.font = `600 ${Math.round(Math.min(W, H) * 0.02)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText(editionLabel.toUpperCase(), W * 0.055, H * 0.055);
      ctx.textAlign = 'right';
      ctx.fillStyle = shiftHex(theme.accent, 42);
      ctx.fillText(unitBadge.toUpperCase(), W * 0.945, H * 0.055);
      ctx.strokeStyle = hexToRgba('#FFFFFF', 0.16);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.055, H * 0.072);
      ctx.lineTo(W * 0.945, H * 0.072);
      ctx.stroke();
      ctx.restore();

      const tags = roleTagsText
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 3);
      while (tags.length < 3) tags.push(['VOCAL', 'HARMONY', 'VISUAL'][tags.length]);

      if (!isPortrait) {
        // --- LANDSCAPE / SQUARE COMPOSITION (16:9 / 4:3 / 1:1) ---
        // Left Glassmorphic Obsidian Console Card
        const cX = W * 0.055;
        const cY = H * 0.125;
        const cW = W * 0.295;
        const cH = H * 0.75;

        ctx.save();
        ctx.fillStyle = hexToRgba('#090E0B', 0.86);
        drawRoundedRectPath(ctx, cX, cY, cW, cH, 28);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(theme.accent, 0.65);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Spinning Vinyl peeking above inset album card inside Console
        drawVinylArtworkDisc(ctx, cX + cW * 0.62, cY + 115, 78, theme.accent);

        // Beveled Album Inset Photo inside Console
        const alX = cX + 28;
        const alY = cY + 34;
        const alW = cW * 0.56;
        const alH = alW;
        ctx.save();
        drawRoundedRectPath(ctx, alX, alY, alW, alH, 22);
        ctx.clip();
        ctx.fillStyle = theme.accentDeep;
        ctx.fillRect(alX, alY, alW, alH);
        if (insetImg) {
          drawPhotoCover(ctx, insetImg, alX, alY, alW, alH, p2Zoom, p2X, p2Y, false, grade);
        }
        ctx.restore();
        ctx.strokeStyle = theme.surfaceLight;
        ctx.lineWidth = 3;
        drawRoundedRectPath(ctx, alX, alY, alW, alH, 22);
        ctx.stroke();

        // Audio Waveform Bars inside Console
        drawAudioSpectrum(ctx, cX + 28, cY + alH + 62, cW - 56, 44, 22, theme.accent);

        // Vertical spine label + 3 clean Role Cards inside Console
        ctx.fillStyle = shiftHex(theme.accent, 45);
        ctx.font = '700 16px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(verticalTag.toUpperCase(), cX + 28, cY + alH + 138);

        tags.forEach((tg, i) => {
          const ty = cY + alH + 158 + i * 54;
          ctx.fillStyle = hexToRgba(theme.surfaceLight, 0.96);
          drawRoundedRectPath(ctx, cX + 28, ty, cW - 56, 42, 12);
          ctx.fill();
          ctx.fillStyle = theme.surfaceInk;
          ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tg, cX + cW / 2, ty + 22, cW - 76);
        });

        // Bottom Track Timer inside Console
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.font = '600 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('▶  01:28', cX + 28, cY + cH - 36);
        ctx.textAlign = 'right';
        ctx.fillText('03:45', cX + cW - 28, cY + cH - 36);
        ctx.restore();

        // Right Stage Preview Window + DRAEVEN Banner
        const mvX = W * 0.655;
        const mvY = H * 0.125;
        const mvW = W * 0.29;
        const mvH = H * 0.43;

        ctx.save();
        ctx.fillStyle = hexToRgba('#090E0B', 0.88);
        drawRoundedRectPath(ctx, mvX, mvY, mvW, H * 0.56, 28);
        ctx.fill();
        ctx.strokeStyle = hexToRgba('#FFFFFF', 0.24);
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Screen cutout inside Right Widget
        ctx.save();
        drawRoundedRectPath(ctx, mvX + 18, mvY + 18, mvW - 36, mvH - 28, 20);
        ctx.clip();
        if (transparentMvCutout) {
          ctx.clearRect(mvX + 18, mvY + 18, mvW - 36, mvH - 28);
        } else {
          ctx.fillStyle = theme.accentDeep;
          ctx.fillRect(mvX + 18, mvY + 18, mvW - 36, mvH - 28);
          if (insetImg) {
            drawPhotoCover(
              ctx,
              insetImg,
              mvX + 18,
              mvY + 18,
              mvW - 36,
              mvH - 28,
              p2Zoom,
              p2X,
              p2Y,
              false,
              grade
            );
          }
        }
        ctx.restore();

        // Clean emerald hairline around screen
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        drawRoundedRectPath(ctx, mvX + 18, mvY + 18, mvW - 36, mvH - 28, 20);
        ctx.stroke();

        // Label below screen
        ctx.fillStyle = theme.badgeBg;
        drawRoundedRectPath(ctx, mvX + 20, mvY + mvH + 14, 185, 42, 10);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 17px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mvBoxLabel.toUpperCase(), mvX + 112, mvY + mvH + 36, 165);

        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(mvBoxSub, mvX + 218, mvY + mvH + 36, mvW - 238);
        ctx.restore();

        // Center Hero Portrait (Smooth Arch Framing)
        if (loadedPhoto1) {
          drawPhotoCover(
            ctx,
            loadedPhoto1,
            W * 0.30,
            H * 0.08,
            W * 0.40,
            H * 0.92,
            p1Zoom,
            p1X,
            p1Y,
            p1Flip,
            grade,
            { left: 0.22, right: 0.22, bottom: 0.12 }
          );
        } else {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.setLineDash([12, 10]);
          ctx.strokeRect(W * 0.37, H * 0.16, W * 0.26, H * 0.68);
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('UPLOAD FOTO UTAMA', W * 0.5, H * 0.5);
          ctx.restore();
        }

        if (showStudioMic) {
          drawStudioCondenserMic(ctx, W * 0.89, H * 0.81, 0.92, theme.accent, theme.surfaceLight);
        }

        // Giant Headline & Script Name across bottom-center
        ctx.save();
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.88)';
        ctx.shadowBlur = 22;
        ctx.font = `900 ${Math.round(H * 0.095)}px ${displayFont}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`${headline1} ${headline2}`.toUpperCase(), W * 0.5, H * 0.85, W * 0.64);

        ctx.font = `italic 600 ${Math.round(H * 0.075)}px ${scriptFont}`;
        ctx.fillStyle = shiftHex(theme.accent, 55);
        ctx.fillText(scriptName, W * 0.5, H * 0.925, W * 0.55);
        ctx.restore();
      } else {
        // --- PORTRAIT / TIKTOK 9:16 & 3:4 COMPOSITION ---
        // Upper Hero Portrait Frame
        const pW = W * 0.86;
        const pH = H * 0.48;
        const pX = W * 0.07;
        const pY = H * 0.095;

        ctx.save();
        drawRoundedRectPath(ctx, pX, pY, pW, pH, 36);
        ctx.clip();
        ctx.fillStyle = theme.accentDeep;
        ctx.fillRect(pX, pY, pW, pH);
        if (loadedPhoto1) {
          drawPhotoCover(ctx, loadedPhoto1, pX, pY, pW, pH, p1Zoom, p1X, p1Y, p1Flip, grade, {
            bottom: 0.22,
          });
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('UPLOAD FOTO UTAMA', W * 0.5, pY + pH * 0.5);
        }
        ctx.restore();
        ctx.strokeStyle = hexToRgba(theme.accent, 0.7);
        ctx.lineWidth = 3;
        drawRoundedRectPath(ctx, pX, pY, pW, pH, 36);
        ctx.stroke();

        // Vinyl Disc + Song Display Lockup Overlap
        drawVinylArtworkDisc(ctx, W * 0.8, pY + pH - 10, 82, theme.accent);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 24;
        ctx.font = `900 ${Math.round(W * 0.11)}px ${displayFont}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`${headline1} ${headline2}`.toUpperCase(), W * 0.5, H * 0.625, W * 0.88);
        ctx.font = `italic 600 ${Math.round(W * 0.082)}px ${scriptFont}`;
        ctx.fillStyle = shiftHex(theme.accent, 55);
        ctx.fillText(scriptName, W * 0.5, H * 0.678, W * 0.82);
        ctx.restore();

        // Bottom Console Module (Audio Waveform + Inset MV Card + Tags)
        const botX = W * 0.07;
        const botY = H * 0.71;
        const botW = W * 0.86;
        const botH = H * 0.22;
        ctx.save();
        ctx.fillStyle = hexToRgba('#090E0B', 0.9);
        drawRoundedRectPath(ctx, botX, botY, botW, botH, 28);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(theme.accent, 0.6);
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inset photo on left of bottom console
        const inS = botH - 40;
        ctx.save();
        drawRoundedRectPath(ctx, botX + 20, botY + 20, inS, inS, 20);
        ctx.clip();
        if (transparentMvCutout) {
          ctx.clearRect(botX + 20, botY + 20, inS, inS);
        } else if (insetImg) {
          drawPhotoCover(ctx, insetImg, botX + 20, botY + 20, inS, inS, p2Zoom, p2X, p2Y, false, grade);
        }
        ctx.restore();

        drawAudioSpectrum(ctx, botX + inS + 44, botY + 34, botW - inS - 72, 48, 20, theme.accent);

        // Role pills horizontally aligned inside bottom console
        const gapPill = 14;
        const pillAreaW = botW - inS - 72;
        const singlePillW = (pillAreaW - gapPill * 2) / 3;
        tags.forEach((tg, idx) => {
          const px = botX + inS + 44 + idx * (singlePillW + gapPill);
          const py = botY + botH - 72;
          ctx.fillStyle = theme.surfaceLight;
          drawRoundedRectPath(ctx, px, py, singlePillW, 40, 12);
          ctx.fill();
          ctx.fillStyle = theme.surfaceInk;
          ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(tg, px + singlePillW / 2, py + 21, singlePillW - 14);
        });
        ctx.restore();
      }
    }

    // =========================================================================
    // LAYOUT 2: SOVEREIGN EDITORIAL POSTER (100% Original Split + Polaroid Stamp)
    // =========================================================================
    else if (templateId === 'sovereign-poster') {
      ctx.fillStyle = theme.bgDark;
      ctx.fillRect(0, 0, W, H);

      const glowS = ctx.createRadialGradient(
        W * 0.32,
        H * 0.45,
        20,
        W * 0.32,
        H * 0.45,
        Math.max(W, H) * 0.65
      );
      glowS.addColorStop(0, hexToRgba(theme.accent, 0.55));
      glowS.addColorStop(0.55, hexToRgba(theme.accentDeep, 0.42));
      glowS.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowS;
      ctx.fillRect(0, 0, W, H);

      drawGridTexture(ctx, W, H, gridDensity * 0.55, theme.accent);

      // Top Double Editorial Hairline Header
      ctx.save();
      ctx.font = `600 ${Math.round(Math.min(W, H) * 0.02)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = shiftHex(theme.accent, 45);
      ctx.textAlign = 'left';
      ctx.fillText(`I · ${editionLabel.toUpperCase()}`, W * 0.055, H * 0.068);
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.textAlign = 'right';
      ctx.fillText(unitBadge.toUpperCase(), W * 0.945, H * 0.068);
      ctx.strokeStyle = hexToRgba(theme.accent, 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W * 0.055, H * 0.088);
      ctx.lineTo(W * 0.945, H * 0.088);
      ctx.stroke();
      ctx.restore();

      const big1 = (headline1.trim() || 'BEYOND').toUpperCase();
      const big2 = (headline2.trim() || 'REALITY').toUpperCase();

      if (!isPortrait) {
        // Landscape Hero Portrait in Smooth Beveled Emerald-Silver Frame (Right 46%)
        const fX = W * 0.52;
        const fY = H * 0.125;
        const fW = W * 0.42;
        const fH = H * 0.78;

        ctx.save();
        drawRoundedRectPath(ctx, fX, fY, fW, fH, 36);
        ctx.clip();
        ctx.fillStyle = theme.accentDeep;
        ctx.fillRect(fX, fY, fW, fH);
        if (loadedPhoto1) {
          drawPhotoCover(ctx, loadedPhoto1, fX, fY, fW, fH, p1Zoom, p1X, p1Y, p1Flip, grade, {
            left: 0.16,
            bottom: 0.14,
          });
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('UPLOAD FOTO UTAMA', fX + fW / 2, fY + fH / 2);
        }
        ctx.restore();

        // Double outline border around main archway
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        drawRoundedRectPath(ctx, fX, fY, fW, fH, 36);
        ctx.stroke();

        // Tilted Collector Polaroid Inset Card (Bottom Center-Right)
        if (insetImg) {
          ctx.save();
          ctx.translate(W * 0.52, H * 0.73);
          ctx.rotate(-0.07);
          const polW = 240;
          const polH = 290;
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 24;
          ctx.fillStyle = theme.surfaceLight;
          drawRoundedRectPath(ctx, -polW / 2, -polH / 2, polW, polH, 16);
          ctx.fill();
          ctx.shadowColor = 'transparent';

          ctx.save();
          drawRoundedRectPath(ctx, -polW / 2 + 14, -polH / 2 + 14, polW - 28, polH - 66, 10);
          ctx.clip();
          drawPhotoCover(
            ctx,
            insetImg,
            -polW / 2 + 14,
            -polH / 2 + 14,
            polW - 28,
            polH - 66,
            p2Zoom,
            p2X,
            p2Y,
            false,
            grade
          );
          ctx.restore();

          ctx.fillStyle = theme.surfaceInk;
          ctx.font = '700 13px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(verticalTag.toUpperCase(), 0, polH / 2 - 22);
          ctx.restore();
        }

        // Left Giant Editorial Display Stack
        const drawGlowWord = (txt: string, x: number, y: number, fSz: number) => {
          ctx.save();
          ctx.font = `900 ${fSz}px ${displayFont}`;
          const m = ctx.measureText(txt).width;
          const fit = Math.min(1, (W * 0.43) / Math.max(1, m));
          ctx.translate(x, y);
          ctx.scale(fit, 1.08);
          const g = ctx.createLinearGradient(0, -fSz * 0.85, 0, 10);
          g.addColorStop(0, theme.metalLight);
          g.addColorStop(0.5, theme.metalLight);
          g.addColorStop(1, theme.metalDark);
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 22;
          ctx.fillStyle = g;
          ctx.fillText(txt, 0, 0);
          ctx.restore();
        };

        drawGlowWord(big1, W * 0.055, H * 0.34, Math.round(H * 0.19));
        drawGlowWord(big2, W * 0.055, H * 0.51, Math.round(H * 0.17));

        // Slanted Script Subtitle
        ctx.save();
        ctx.font = `italic 600 ${Math.round(H * 0.088)}px ${scriptFont}`;
        ctx.fillStyle = shiftHex(theme.accent, 52);
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 14;
        ctx.fillText(scriptName, W * 0.06, H * 0.60, W * 0.42);
        ctx.restore();

        // Editorial Lore/Concept Block with Clean Corner Brackets
        const lines = quoteText.split('\n').slice(0, 3);
        ctx.save();
        ctx.fillStyle = hexToRgba('#090F0C', 0.8);
        drawRoundedRectPath(ctx, W * 0.055, H * 0.65, W * 0.38, H * 0.19, 16);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(theme.accent, 0.5);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.font = '500 22px "Cormorant Garamond", Georgia, serif';
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, W * 0.078, H * 0.705 + idx * 38, W * 0.335);
        });
        ctx.restore();
      } else {
        // --- PORTRAIT / TIKTOK 9:16 & 3:4 COMPOSITION ---
        const fX = W * 0.08;
        const fY = H * 0.115;
        const fW = W * 0.84;
        const fH = H * 0.46;

        ctx.save();
        drawRoundedRectPath(ctx, fX, fY, fW, fH, 34);
        ctx.clip();
        ctx.fillStyle = theme.accentDeep;
        ctx.fillRect(fX, fY, fW, fH);
        if (loadedPhoto1) {
          drawPhotoCover(ctx, loadedPhoto1, fX, fY, fW, fH, p1Zoom, p1X, p1Y, p1Flip, grade, {
            bottom: 0.2,
          });
        } else {
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('UPLOAD FOTO UTAMA', W * 0.5, fY + fH / 2);
        }
        ctx.restore();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        drawRoundedRectPath(ctx, fX, fY, fW, fH, 34);
        ctx.stroke();

        // Polaroid mini stamp corner
        if (insetImg) {
          ctx.save();
          ctx.translate(W * 0.8, fY + fH - 36);
          ctx.rotate(-0.08);
          ctx.fillStyle = theme.surfaceLight;
          drawRoundedRectPath(ctx, -95, -110, 190, 220, 14);
          ctx.fill();
          ctx.save();
          drawRoundedRectPath(ctx, -83, -98, 166, 166, 8);
          ctx.clip();
          drawPhotoCover(ctx, insetImg, -83, -98, 166, 166, p2Zoom, p2X, p2Y, false, grade);
          ctx.restore();
          ctx.fillStyle = theme.surfaceInk;
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(verticalTag.toUpperCase(), 0, 96);
          ctx.restore();
        }

        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = `900 ${Math.round(W * 0.13)}px ${displayFont}`;
        ctx.fillStyle = theme.metalLight;
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 22;
        ctx.fillText(`${big1} ${big2}`, W * 0.5, H * 0.67, W * 0.88);
        ctx.font = `italic 600 ${Math.round(W * 0.085)}px ${scriptFont}`;
        ctx.fillStyle = shiftHex(theme.accent, 52);
        ctx.fillText(scriptName, W * 0.5, H * 0.728, W * 0.82);

        // Quote Box
        const lines = quoteText.split('\n').slice(0, 3);
        ctx.fillStyle = hexToRgba('#090F0C', 0.82);
        drawRoundedRectPath(ctx, W * 0.08, H * 0.76, W * 0.84, H * 0.14, 18);
        ctx.fill();
        ctx.strokeStyle = hexToRgba(theme.accent, 0.5);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.font = '500 24px "Cormorant Garamond", Georgia, serif';
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, W * 0.5, H * 0.798 + idx * 36, W * 0.76);
        });
        ctx.restore();
      }

      // SNS Strip Bottom-Left
      ctx.save();
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.textAlign = 'left';
      ctx.fillText(`TikTok: ${tiktokHandle}   ·   YT: ${youtubeHandle}`, W * 0.055, H * 0.935);
      ctx.restore();
    }

    // =========================================================================
    // LAYOUT 3: ARCANE CHROME BROADCAST (100% Original Viewfinder + Chrome Seal)
    // =========================================================================
    else {
      ctx.fillStyle = theme.bgDark;
      ctx.fillRect(0, 0, W, H);

      if (insetImg) {
        ctx.save();
        ctx.globalAlpha = 0.2;
        drawPhotoCover(ctx, insetImg, 0, 0, W, H, 120, 0, 0, true, { ...grade, mono: true });
        ctx.restore();
      }

      const spot = ctx.createRadialGradient(
        W * 0.5,
        H * 0.48,
        50,
        W * 0.5,
        H * 0.48,
        Math.max(W, H) * 0.65
      );
      spot.addColorStop(0, hexToRgba(theme.accent, 0.32));
      spot.addColorStop(0.6, 'rgba(6,8,7,0.84)');
      spot.addColorStop(1, 'rgba(0,0,0,0.96)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, W, H);

      drawGridTexture(ctx, W, H, gridDensity * 0.45, theme.metalDark);

      if (enableMandala) {
        drawArcaneMandalaRing(
          ctx,
          W * 0.5,
          isPortrait ? H * 0.45 : H * 0.5,
          Math.min(W, H) * 0.42,
          theme.metalLight,
          0.22
        );
      }

      // Broadcast Viewfinder Corner Brackets [ ⌜ ⌝ ⌞ ⌟ ]
      ctx.save();
      ctx.strokeStyle = hexToRgba(theme.metalLight, 0.68);
      ctx.lineWidth = 3;
      const bPad = 36;
      const bLen = 46;
      // TL
      ctx.beginPath();
      ctx.moveTo(bPad, bPad + bLen);
      ctx.lineTo(bPad, bPad);
      ctx.lineTo(bPad + bLen, bPad);
      ctx.stroke();
      // TR
      ctx.beginPath();
      ctx.moveTo(W - bPad - bLen, bPad);
      ctx.lineTo(W - bPad, bPad);
      ctx.lineTo(W - bPad, bPad + bLen);
      ctx.stroke();
      // BL
      ctx.beginPath();
      ctx.moveTo(bPad, H - bPad - bLen);
      ctx.lineTo(bPad, H - bPad);
      ctx.lineTo(bPad + bLen, H - bPad);
      ctx.stroke();
      // BR
      ctx.beginPath();
      ctx.moveTo(W - bPad - bLen, H - bPad);
      ctx.lineTo(W - bPad, H - bPad);
      ctx.lineTo(W - bPad, H - bPad - bLen);
      ctx.stroke();
      ctx.restore();

      // Top Viewfinder Telemetry Tag (Clean DRAEVEN Edition Copy)
      ctx.save();
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText(`◈ ${editionLabel.toUpperCase()}`, bPad + 20, bPad + 28);
      ctx.textAlign = 'right';
      ctx.fillStyle = shiftHex(theme.accent, 42);
      ctx.fillText(unitBadge.toUpperCase(), W - bPad - 20, bPad + 28);
      ctx.restore();

      // Giant Metallic Chrome Headline behind subject
      const bigTitle = `${headline1.trim() || 'BEYOND'} ${headline2.trim() || 'REALITY'}`.toUpperCase();
      ctx.save();
      const cFontSz = Math.round(isPortrait ? W * 0.24 : H * 0.34);
      ctx.font = `900 ${cFontSz}px ${displayFont}`;
      const rW = ctx.measureText(bigTitle).width;
      const fit = (W * 0.84) / Math.max(1, rW);
      ctx.translate(W * 0.5, isPortrait ? H * 0.28 : H * 0.57);
      ctx.scale(fit, 1.32);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      const chrGrad = ctx.createLinearGradient(0, -cFontSz * 0.9, 0, 12);
      chrGrad.addColorStop(0, theme.metalDark);
      chrGrad.addColorStop(0.35, theme.metalLight);
      chrGrad.addColorStop(0.68, shiftHex(theme.metalDark, 18));
      chrGrad.addColorStop(1, '#121514');
      ctx.fillStyle = chrGrad;
      ctx.fillText(bigTitle, 0, 0);
      ctx.restore();

      // Center Foreground Subject Portrait
      const heroBox = isPortrait
        ? { x: W * 0.14, y: H * 0.16, w: W * 0.72, h: H * 0.60 }
        : { x: W * 0.27, y: H * 0.10, w: W * 0.46, h: H * 0.80 };

      if (loadedPhoto1) {
        drawPhotoCover(
          ctx,
          loadedPhoto1,
          heroBox.x,
          heroBox.y,
          heroBox.w,
          heroBox.h,
          p1Zoom,
          p1X,
          p1Y,
          p1Flip,
          grade,
          { left: 0.22, right: 0.22, bottom: 0.14 }
        );
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.setLineDash([12, 10]);
        ctx.strokeRect(heroBox.x + 30, heroBox.y + 30, heroBox.w - 60, heroBox.h - 60);
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('UPLOAD FOTO UTAMA', W * 0.5, heroBox.y + heroBox.h * 0.5);
        ctx.restore();
      }

      // Sleek Frequency & Ticket Card Overlay at Bottom
      const cardY = isPortrait ? H * 0.77 : H * 0.76;
      const cardW = isPortrait ? W * 0.84 : W * 0.72;
      const cardX = (W - cardW) / 2;
      const cardH = isPortrait ? 180 : 128;

      ctx.save();
      ctx.fillStyle = hexToRgba('#080C0A', 0.88);
      drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 20);
      ctx.fill();
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `italic 600 ${Math.round(Math.min(W, H) * 0.058)}px ${scriptFont}`;
      ctx.fillText(scriptName, W * 0.5, cardY + 58, cardW - 60);

      // Decorative barcode bars on bottom-right of ticket card
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let bx = 0; bx < 18; bx++) {
        const bw = bx % 3 === 0 ? 4 : 2;
        ctx.fillRect(cardX + cardW - 108 + bx * 5, cardY + cardH - 42, bw, 22);
      }

      ctx.fillStyle = shiftHex(theme.accent, 48);
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${verticalTag.toUpperCase()}  ·  ${mvBoxLabel.toUpperCase()}`,
        cardX + 28,
        cardY + cardH - 24
      );
      ctx.restore();
    }

    // Sparkles
    if (enableSparkles) {
      drawFourPointStar(ctx, W * 0.14, H * 0.17, 30);
      drawFourPointStar(ctx, W * 0.86, H * 0.22, 34);
      drawFourPointStar(ctx, W * 0.83, H * 0.78, 26);
    }

    // Optional Crisp Page-Curl Top-Right
    if (enablePageCurl) {
      drawCleanCornerFold(
        ctx,
        W,
        Math.round((Math.min(W, H) / 1080) * 210 * (pageCurlSize / 100)),
        theme.surfaceLight
      );
    }

    // Permanent Locked DRAEVEN'S Watermark Stamp
    ctx.save();
    const wmX = W * 0.5;
    const wmY = H - 20;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 6;
    if (loadedLogo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(wmX - 176, wmY - 4, 10, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(loadedLogo, wmX - 186, wmY - 14, 20, 20);
      ctx.restore();
    }
    ctx.fillText("DRAEVEN'S ENTERTAINMENT · OFFICIAL MVL STUDIO", wmX + 6, wmY);
    ctx.restore();
  }, [
    templateId,
    activeSize,
    theme,
    editionLabel,
    unitBadge,
    headline1,
    headline2,
    scriptName,
    verticalTag,
    roleTagsText,
    mvBoxLabel,
    mvBoxSub,
    quoteText,
    tiktokHandle,
    youtubeHandle,
    displayFont,
    scriptFont,
    fontTick,
    loadedPhoto1,
    loadedPhoto2,
    loadedLogo,
    p1Zoom,
    p1X,
    p1Y,
    p1Flip,
    p2Zoom,
    p2X,
    p2Y,
    transparentMvCutout,
    brightness,
    contrast,
    saturation,
    warmth,
    hdSharpen,
    monoFilter,
    enableSparkles,
    enableMandala,
    enablePageCurl,
    pageCurlSize,
    gridDensity,
    showStudioMic,
  ]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playLock();
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `draeven-mvl-${templateId}-${sizeId.replace(':', 'x')}.png`;
    a.click();
    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2600);
  };

  return (
    <div className="space-y-6">
      {/* TEMPLATE STYLE CHOOSER + PLATFORM SIZE BAR + LIVE PREVIEW */}
      <div className="rounded-2xl border border-[#BFC8C1]/18 bg-[#0B110E] p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#BFC8C1]/12 pb-4">
          <div>
            <p className="text-[11px] font-mono tracking-[0.18em] text-[#6EE7B7]">
              DESAIN ORISINAL DRAEVEN’S · YOUTUBE &amp; TIKTOK
            </p>
            <p className="text-xs text-[#BFC8C1]/75">
              3 tata letak eksklusif buatan khusus DRAEVEN’S (bebas plagiat) yang otomatis
              menyesuaikan rasio YouTube (16:9), TikTok (9:16), maupun Feed (3:4 / 1:1 / 4:3).
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#2A7A53] bg-[#1D563A] px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-[#E7ECE8] hover:bg-[#2A7A53] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {exportSuccess
                ? 'TERUNDUH (PNG)!'
                : `UNDUH ${activeSize.shortLabel.toUpperCase()}`}
            </span>
          </button>
        </div>

        {/* Platform Size Selector (YouTube 16:9, TikTok 9:16, Feed 3:4, Square 1:1, Classic 4:3) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-[#7E8982] mr-1">UKURAN PLATFORM:</span>
          {MVL_SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                playClick();
                setSizeId(s.id);
              }}
              className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                sizeId === s.id
                  ? 'border-[#6EE7B7] bg-[#10251B] text-[#E7ECE8]'
                  : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#BFC8C1]/80 hover:border-[#2A7A53]'
              }`}
            >
              <span className="block text-xs font-medium">{s.shortLabel}</span>
              <span className="block text-[10px] font-mono text-[#6EE7B7]">{s.platformHint}</span>
            </button>
          ))}
        </div>

        {/* 3 Original DRAEVEN Templates */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              id: 'sanctum-studio' as const,
              title: '01 · Sanctum Resonance Frame',
              desc: 'Konsol audio gelap, vinyl disc, spektrum suara, layar Stage Visual (bisa dibolongkan PNG), plus ilustrasi mikrofon studio.',
            },
            {
              id: 'sovereign-poster' as const,
              title: '02 · Sovereign Editorial Poster',
              desc: 'Bingkai lengkung ganda, kartu polaroid kolektor miring, judul metalik bergradasi, kutipan elegan & lipatan sudut opsional.',
            },
            {
              id: 'arcane-chrome' as const,
              title: '03 · Arcane Chrome Broadcast',
              desc: 'Viewfinder sudut dimensi, lingkaran mandala sihir di latar, judul krom raksasa, dan tiket barcode frekuensi bawah.',
            },
          ].map((tpl) => {
            const active = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => selectTemplate(tpl.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#6EE7B7] bg-[#10251B]/85 text-[#E7ECE8]'
                    : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#BFC8C1] hover:border-[#2A7A53]'
                }`}
              >
                <p className="font-mono text-xs text-[#6EE7B7]">{tpl.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#BFC8C1]/80">{tpl.desc}</p>
              </button>
            );
          })}
        </div>

        {/* CANVAS PREVIEW */}
        <div className="flex justify-center rounded-xl border border-[#BFC8C1]/15 bg-[#050706] p-3 sm:p-5">
          <canvas
            ref={canvasRef}
            className={`w-full ${
              sizeId === '16:9'
                ? 'max-w-5xl'
                : sizeId === '4:3'
                ? 'max-w-3xl'
                : sizeId === '1:1'
                ? 'max-w-xl'
                : sizeId === '3:4'
                ? 'max-w-md'
                : 'max-w-sm'
            } ${activeSize.aspectClass} rounded-lg border border-[#BFC8C1]/20 shadow-[0_20px_55px_rgba(0,0,0,0.8)]`}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#7E8982]">
          <span className="inline-flex items-center gap-1.5 text-[#BFC8C1]/80">
            <Lock className="h-3.5 w-3.5 text-[#2A7A53]" aria-hidden="true" />
            Watermark resmi DRAEVEN’S ENTERTAINMENT terpasang permanen di semua ukuran YouTube &amp; TikTok.
          </span>
          <button
            type="button"
            onClick={resetTemplateDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFC8C1]/20 px-3 py-1 text-[11px] text-[#BFC8C1] hover:border-[#2A7A53] hover:text-[#E7ECE8]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset Pengaturan</span>
          </button>
        </div>
      </div>

      {/* CONTROLS PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: PHOTOS + GRADING + DECORATION TOGGLES */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#BFC8C1]/10 pb-3">
              <div className="flex items-center gap-2">
                <ImagePlus className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
                <h3 className="font-serif text-xl text-[#E7ECE8]">
                  Foto Utama &amp; Foto Pendukung
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setP1Flip((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-mono ${
                  p1Flip
                    ? 'border-[#2A7A53] bg-[#10251B] text-[#6EE7B7]'
                    : 'border-[#BFC8C1]/20 text-[#BFC8C1]'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Balik Utama</span>
              </button>
            </div>

            <input
              ref={photo1InputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload(1)}
              className="hidden"
            />
            <input
              ref={photo2InputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload(2)}
              className="hidden"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => photo1InputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#2A7A53]/75 bg-[#080B09] px-4 py-3 text-xs font-medium text-[#E7ECE8] hover:border-[#6EE7B7]"
              >
                <Upload className="h-4 w-4 text-[#6EE7B7]" aria-hidden="true" />
                <span>{photo1Url ? 'Ganti Foto Utama' : 'Upload Foto Utama'}</span>
              </button>

              <button
                type="button"
                onClick={() => photo2InputRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#BFC8C1]/35 bg-[#080B09] px-4 py-3 text-xs font-medium text-[#BFC8C1] hover:border-[#6EE7B7] hover:text-[#E7ECE8]"
              >
                <Upload className="h-4 w-4 text-[#BFC8C1]" aria-hidden="true" />
                <span>{photo2Url ? 'Ganti Foto Inset 2' : 'Upload Foto Inset 2'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Zoom Utama</span>
                  <span>{p1Zoom}%</span>
                </span>
                <input
                  type="range"
                  min={100}
                  max={210}
                  value={p1Zoom}
                  onChange={(e) => setP1Zoom(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Zoom Foto 2</span>
                  <span>{p2Zoom}%</span>
                </span>
                <input
                  type="range"
                  min={100}
                  max={210}
                  value={p2Zoom}
                  onChange={(e) => setP2Zoom(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Geser X Utama</span>
                  <span>{p1X}%</span>
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={p1X}
                  onChange={(e) => setP1X(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Geser Y Utama</span>
                  <span>{p1Y}%</span>
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={p1Y}
                  onChange={(e) => setP1Y(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Geser X Foto 2</span>
                  <span>{p2X}%</span>
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={p2X}
                  onChange={(e) => setP2X(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <label className="space-y-1">
                <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                  <span>Geser Y Foto 2</span>
                  <span>{p2Y}%</span>
                </span>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={p2Y}
                  onChange={(e) => setP2Y(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>
            </div>

            <div className="border-t border-[#BFC8C1]/10 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.14em] text-[#6EE7B7]">
                  <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>EDIT WARNA FOTO &amp; HD</span>
                </p>
                <button
                  type="button"
                  onClick={() => setMonoFilter((v) => !v)}
                  className={`rounded-lg border px-2.5 py-1 text-[10px] font-mono ${
                    monoFilter
                      ? 'border-[#6EE7B7] bg-[#10251B] text-[#6EE7B7]'
                      : 'border-[#BFC8C1]/20 text-[#BFC8C1]'
                  }`}
                >
                  {monoFilter ? 'B&W MONO: AKTIF' : 'B&W MONO: MATI'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                    <span>Cerah</span>
                    <span>{brightness}%</span>
                  </span>
                  <input
                    type="range"
                    min={70}
                    max={145}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-[#2A7A53]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                    <span>Kontras</span>
                    <span>{contrast}%</span>
                  </span>
                  <input
                    type="range"
                    min={75}
                    max={160}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-[#2A7A53]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                    <span>Saturasi</span>
                    <span>{saturation}%</span>
                  </span>
                  <input
                    type="range"
                    min={30}
                    max={175}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full accent-[#2A7A53]"
                  />
                </label>

                <label className="space-y-1">
                  <span className="flex justify-between font-mono text-[10px] text-[#BFC8C1]">
                    <span>Hangat</span>
                    <span>{warmth}</span>
                  </span>
                  <input
                    type="range"
                    min={-30}
                    max={30}
                    value={warmth}
                    onChange={(e) => setWarmth(Number(e.target.value))}
                    className="w-full accent-[#2A7A53]"
                  />
                </label>

                <label className="space-y-1 col-span-2">
                  <span className="flex justify-between font-mono text-[10px] text-[#6EE7B7]">
                    <span>Ketajaman HD (Unsharp)</span>
                    <span>{hdSharpen}%</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={hdSharpen}
                    onChange={(e) => setHdSharpen(Number(e.target.value))}
                    className="w-full accent-[#6EE7B7]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* ORIGINAL GRAPHIC ELEMENTS */}
          <div className="rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#BFC8C1]/10 pb-3">
              <Layers className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
              <h3 className="font-serif text-xl text-[#E7ECE8]">
                Elemen Grafis Orisinal DRAEVEN
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 sm:col-span-2">
                <span className="flex justify-between font-mono text-[11px] text-[#BFC8C1]">
                  <span>Tekstur Grid &amp; Titik Latar</span>
                  <span>{gridDensity}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={gridDensity}
                  onChange={(e) => setGridDensity(Number(e.target.value))}
                  className="w-full accent-[#2A7A53]"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setEnableMandala((v) => !v);
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                  enableMandala
                    ? 'border-[#2A7A53] bg-[#10251B] text-[#E7ECE8]'
                    : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#7E8982]'
                }`}
              >
                <span>Cincin Mandala Geometri</span>
                <span className="font-mono text-[11px]">
                  {enableMandala ? 'AKTIF' : 'MATI'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setEnableSparkles((v) => !v);
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                  enableSparkles
                    ? 'border-[#2A7A53] bg-[#10251B] text-[#E7ECE8]'
                    : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#7E8982]'
                }`}
              >
                <span>Kilau Bintang 4-Arah</span>
                <span className="font-mono text-[11px]">
                  {enableSparkles ? 'AKTIF' : 'MATI'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setEnablePageCurl((v) => !v);
                }}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                  enablePageCurl
                    ? 'border-[#2A7A53] bg-[#10251B] text-[#E7ECE8]'
                    : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#7E8982]'
                }`}
              >
                <span>Lipatan Sudut Kanan Atas</span>
                <span className="font-mono text-[11px]">
                  {enablePageCurl ? 'AKTIF' : 'MATI'}
                </span>
              </button>

              {templateId === 'sanctum-studio' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setShowStudioMic((v) => !v);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                      showStudioMic
                        ? 'border-[#2A7A53] bg-[#10251B] text-[#E7ECE8]'
                        : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#7E8982]'
                    }`}
                  >
                    <span>Aksen Mikrofon Studio</span>
                    <span className="font-mono text-[11px]">
                      {showStudioMic ? 'AKTIF' : 'MATI'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setTransparentMvCutout((v) => !v);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
                      transparentMvCutout
                        ? 'border-[#6EE7B7] bg-[#10251B] text-[#6EE7B7]'
                        : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#BFC8C1]'
                    }`}
                  >
                    <span>Bolongkan Kotak Layar (PNG)</span>
                    <span className="font-mono text-[11px]">
                      {transparentMvCutout ? 'TRANSPARAN' : 'FOTO INSET'}
                    </span>
                  </button>
                </>
              )}

              {enablePageCurl && (
                <label className="space-y-1 sm:col-span-2">
                  <span className="flex justify-between font-mono text-[11px] text-[#BFC8C1]">
                    <span>Ukuran Lipatan Sudut</span>
                    <span>{pageCurlSize}%</span>
                  </span>
                  <input
                    type="range"
                    min={65}
                    max={140}
                    value={pageCurlSize}
                    onChange={(e) => setPageCurlSize(Number(e.target.value))}
                    className="w-full accent-[#2A7A53]"
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TYPOGRAPHY + CUSTOM FONT + COLORS */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#BFC8C1]/10 pb-3">
              <div className="flex items-center gap-2">
                <Type className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
                <h3 className="font-serif text-xl text-[#E7ECE8]">
                  Judul, Skrip &amp; Impor Font Sendiri
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  ref={fontInputRef}
                  type="file"
                  accept=".ttf,.otf,.woff,.woff2"
                  onChange={handleFontUpload('display')}
                  className="hidden"
                />
                <input
                  ref={scriptFontInputRef}
                  type="file"
                  accept=".ttf,.otf,.woff,.woff2"
                  onChange={handleFontUpload('script')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fontInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2A7A53]/60 bg-[#10251B] px-2.5 py-1.5 text-[10px] font-mono text-[#6EE7B7] hover:bg-[#1D563A]"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>IMPOR FONT JUDUL</span>
                </button>
                <button
                  type="button"
                  onClick={() => scriptFontInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#BFC8C1]/25 bg-[#080B09] px-2.5 py-1.5 text-[10px] font-mono text-[#E7ECE8] hover:border-[#2A7A53]"
                >
                  <Sparkles className="h-3 w-3 text-[#6EE7B7]" aria-hidden="true" />
                  <span>IMPOR FONT SKRIP</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Judul Besar Kata 1</span>
                <input
                  type="text"
                  value={headline1}
                  onChange={(e) => setHeadline1(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-sm text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Judul Besar Kata 2</span>
                <input
                  type="text"
                  value={headline2}
                  onChange={(e) => setHeadline2(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-sm text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Nama / Subjudul Skrip</span>
                <input
                  type="text"
                  value={scriptName}
                  onChange={(e) => setScriptName(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-sm text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Label Edisi Kecil</span>
                <input
                  type="text"
                  value={verticalTag}
                  onChange={(e) => setVerticalTag(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-sm text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Teks Header Kiri</span>
                <input
                  type="text"
                  value={editionLabel}
                  onChange={(e) => setEditionLabel(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Teks Header Kanan</span>
                <input
                  type="text"
                  value={unitBadge}
                  onChange={(e) => setUnitBadge(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">3 Peran / Tag (koma)</span>
                <input
                  type="text"
                  value={roleTagsText}
                  onChange={(e) => setRoleTagsText(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Label Kartu Layar</span>
                <input
                  type="text"
                  value={mvBoxLabel}
                  onChange={(e) => setMvBoxLabel(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Subjudul Kartu Layar</span>
                <input
                  type="text"
                  value={mvBoxSub}
                  onChange={(e) => setMvBoxSub(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Akun TikTok</span>
                <input
                  type="text"
                  value={tiktokHandle}
                  onChange={(e) => setTiktokHandle(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Akun YouTube</span>
                <input
                  type="text"
                  value={youtubeHandle}
                  onChange={(e) => setYoutubeHandle(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1 sm:col-span-2">
                <span className="font-mono text-[10px] text-[#BFC8C1]">
                  Catatan / Kutipan Lirik Poster
                </span>
                <textarea
                  rows={2}
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Font Judul</span>
                <select
                  value={displayFont}
                  onChange={(e) => {
                    setDisplayFont(e.target.value);
                    setImportedDisplayFont(null);
                  }}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                >
                  {BUILTIN_DISPLAY_FONTS.map((f) => (
                    <option key={f.label} value={f.family}>
                      {f.label}
                    </option>
                  ))}
                  {importedDisplayFont && (
                    <option value={displayFont}>Kustom: {importedDisplayFont}</option>
                  )}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10px] text-[#BFC8C1]">Font Skrip Elegan</span>
                <select
                  value={scriptFont}
                  onChange={(e) => {
                    setScriptFont(e.target.value);
                    setImportedScriptFont(null);
                  }}
                  className="w-full rounded-xl border border-[#BFC8C1]/20 bg-[#080B09] px-3 py-2 text-xs text-[#E7ECE8]"
                >
                  {BUILTIN_SCRIPT_FONTS.map((f) => (
                    <option key={f.label} value={f.family}>
                      {f.label}
                    </option>
                  ))}
                  {importedScriptFont && (
                    <option value={scriptFont}>Kustom: {importedScriptFont}</option>
                  )}
                </select>
              </label>
            </div>
          </div>

          {/* PALET WARNA */}
          <div className="rounded-2xl border border-[#BFC8C1]/15 bg-[#0D1310] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-[#BFC8C1]/10 pb-3">
              <Palette className="h-4 w-4 text-[#2A7A53]" aria-hidden="true" />
              <h3 className="font-serif text-xl text-[#E7ECE8]">
                Palet Tema &amp; Warna Kustom
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MVL_COLOR_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playClick();
                    setThemeId(t.id);
                    setTheme(t);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs ${
                    themeId === t.id
                      ? 'border-[#2A7A53] bg-[#10251B] text-[#E7ECE8]'
                      : 'border-[#BFC8C1]/15 bg-[#080B09] text-[#BFC8C1] hover:border-[#BFC8C1]/40'
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/30 shrink-0"
                    style={{ backgroundColor: t.accent }}
                  />
                  <span className="truncate">{t.name}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-1">
              <label className="flex items-center justify-between rounded-xl border border-[#BFC8C1]/15 bg-[#080B09] px-3 py-2">
                <span className="text-[#BFC8C1]">Aksen Utama</span>
                <input
                  type="color"
                  value={theme.accent}
                  onChange={(e) => setTheme((t) => ({ ...t, accent: e.target.value }))}
                  className="h-6 w-8 cursor-pointer bg-transparent"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#BFC8C1]/15 bg-[#080B09] px-3 py-2">
                <span className="text-[#BFC8C1]">Kartu Terang</span>
                <input
                  type="color"
                  value={theme.surfaceLight}
                  onChange={(e) => setTheme((t) => ({ ...t, surfaceLight: e.target.value }))}
                  className="h-6 w-8 cursor-pointer bg-transparent"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl border border-[#BFC8C1]/15 bg-[#080B09] px-3 py-2">
                <span className="text-[#BFC8C1]">Kilau Metalik</span>
                <input
                  type="color"
                  value={theme.metalDark}
                  onChange={(e) => setTheme((t) => ({ ...t, metalDark: e.target.value }))}
                  className="h-6 w-8 cursor-pointer bg-transparent"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
