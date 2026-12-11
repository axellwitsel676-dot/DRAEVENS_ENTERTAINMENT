import { hexToRgba, shiftHex, type CustomColorScheme } from '../../utils/colorUtils';

export type CardSizeId = '1:1' | '5:3' | '3:4' | '9:16';
export type CardStyleId =
  | 'decocard-classic'
  | 'obsidian-vip'
  | 'sovereign-dossier'
  | 'arcane-ticket';

export interface CardSizeSpec {
  id: CardSizeId;
  label: string;
  sublabel: string;
  width: number;
  height: number;
  aspectClass: string;
}

export interface CardStyleMeta {
  id: CardStyleId;
  code: string;
  label: string;
  description: string;
}

export interface CardRenderData {
  callName: string;
  dominionText: string;
  coordText: string;
  sealCode: string;
  traineeName: string;
  faceClaimLabel: string;
  division: string;
}

export interface RenderCardContext {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  sizeId: CardSizeId;
  styleId: CardStyleId;
  colors: CustomColorScheme;
  data: CardRenderData;
  logoImg: HTMLImageElement | null;
  portraitImg: HTMLImageElement | null;
}

export const CARD_STYLES: CardStyleMeta[] = [
  {
    id: 'decocard-classic',
    code: '01 · DECO CARD',
    label: 'Deco Card Classic',
    description: 'Panel PROFILE bertingkat dengan stiker washi tape, gem, & cap resmi.',
  },
  {
    id: 'obsidian-vip',
    code: '02 · VIP PASS',
    label: 'Obsidian VIP Pass',
    description: 'Kartu akses agensi dengan lubang lanyard metalik, bingkai lengkung, & garis halus.',
  },
  {
    id: 'sovereign-dossier',
    code: '03 · EDITORIAL',
    label: 'Sovereign Editorial',
    description: 'Potret besar menyatu gradasi dengan tipografi serif megah bergaya sampul majalah.',
  },
  {
    id: 'arcane-ticket',
    code: '04 · PORTAL PASS',
    label: 'Arcane Portal Ticket',
    description: 'Desain tiket kolektor bergerigi dengan garis sobekan, spektrum aura, & segel.',
  },
];

export const CARD_SIZES: CardSizeSpec[] = [
  {
    id: '1:1',
    label: '1 : 1',
    sublabel: 'Square Feed',
    width: 1080,
    height: 1080,
    aspectClass: 'aspect-square w-full max-w-[480px] mx-auto',
  },
  {
    id: '5:3',
    label: '5 : 3',
    sublabel: 'ID Lanskap',
    width: 1200,
    height: 720,
    aspectClass: 'aspect-[5/3] w-full',
  },
  {
    id: '3:4',
    label: '3 : 4',
    sublabel: 'Potret Dossier',
    width: 1080,
    height: 1440,
    aspectClass: 'aspect-[3/4] w-full max-w-[400px] mx-auto',
  },
  {
    id: '9:16',
    label: '9 : 16',
    sublabel: 'Story / Reels',
    width: 1080,
    height: 1920,
    aspectClass: 'aspect-[9/16] w-full max-w-[310px] mx-auto',
  },
];

function clipAndFitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (ctx.measureText(`${trimmed}...`).width > maxWidth && trimmed.length > 0) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}...`;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCoverImageInRoundedRect(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  colors: CustomColorScheme
) {
  const tintFactor = Math.max(0, Math.min(1, colors.photoTintStrength / 100));
  const darkTint = shiftHex(colors.bgColor, -0.68);
  const midTint = colors.bgColor;

  ctx.save();
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.clip();

  if (img) {
    const scale = Math.max(w / img.width, h / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    ctx.drawImage(img, x + (w - drawW) / 2, y + (h - drawH) / 2, drawW, drawH);

    const photoGrad = ctx.createLinearGradient(x, y, x, y + h);
    photoGrad.addColorStop(0, hexToRgba(midTint, 0.32 * tintFactor));
    photoGrad.addColorStop(0.45, hexToRgba(colors.accentColor, 0.1 * tintFactor));
    photoGrad.addColorStop(0.78, hexToRgba(colors.panelColor, 0.44 * tintFactor));
    photoGrad.addColorStop(1, hexToRgba(darkTint, 0.88 * tintFactor));
    ctx.fillStyle = photoGrad;
    ctx.fillRect(x, y, w, h);

    const vignette = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.42,
      w * 0.2,
      x + w * 0.5,
      y + h * 0.45,
      Math.max(w, h) * 0.75
    );
    vignette.addColorStop(0, hexToRgba(midTint, 0));
    vignette.addColorStop(1, hexToRgba(darkTint, 0.58 * tintFactor));
    ctx.fillStyle = vignette;
    ctx.fillRect(x, y, w, h);
  } else {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, colors.panelColor);
    grad.addColorStop(1, darkTint);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  ctx.strokeStyle = hexToRgba(colors.accentColor, 0.65);
  ctx.lineWidth = 2;
  const t = 18;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 14 + t);
  ctx.lineTo(x + 14, y + 14);
  ctx.lineTo(x + 14 + t, y + 14);
  ctx.moveTo(x + w - 14 - t, y + 14);
  ctx.lineTo(x + w - 14, y + 14);
  ctx.lineTo(x + w - 14, y + 14 + t);
  ctx.stroke();

  ctx.restore();
}

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  accentGlow: string,
  alpha = 0.85
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 1.45);
  glow.addColorStop(0, hexToRgba(accentGlow, 0.72));
  glow.addColorStop(1, hexToRgba(accentGlow, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  const inner = radius * 0.24;
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStarburstSticker(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  label: string,
  colors: CustomColorScheme
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.14);
  const points = 16;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.78;
    const ang = (Math.PI * i) / points;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#F0F5F1';
  ctx.fill();
  ctx.strokeStyle = shiftHex(colors.panelColor, -0.4);
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = colors.bgColor;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = shiftHex(colors.panelColor, -0.45);
  ctx.font = `900 ${Math.max(8, Math.round(r * 0.26))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, r * 0.1);
  ctx.restore();
}

function drawWashiTape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angleRad: number,
  w: number,
  h: number,
  colors: CustomColorScheme
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.fillStyle = hexToRgba(colors.accentColor, 0.36);
  ctx.strokeStyle = 'rgba(240, 245, 241, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeRect(-w / 2, -h / 2, w, h);

  ctx.strokeStyle = hexToRgba(colors.panelColor, 0.42);
  ctx.lineWidth = 2;
  for (let x = -w / 2 + 10; x < w / 2; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, -h / 2);
    ctx.lineTo(x - 8, h / 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCollectorBarcode(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  codeText: string,
  colors: CustomColorScheme
) {
  const darkInk = shiftHex(colors.panelColor, -0.55);
  ctx.save();
  drawRoundedRectPath(ctx, bx, by, bw, bh, 8);
  ctx.fillStyle = 'rgba(240, 245, 241, 0.94)';
  ctx.fill();
  ctx.strokeStyle = darkInk;
  ctx.lineWidth = 2;
  ctx.stroke();

  const innerPadX = 10;
  const barTop = by + 7;
  const barH = bh - 24;
  const usableW = bw - innerPadX * 2;

  let seed = 17;
  for (let i = 0; i < codeText.length; i++) {
    seed = (seed * 31 + codeText.charCodeAt(i)) % 997;
  }

  let cursor = bx + innerPadX;
  let idx = 0;
  ctx.fillStyle = darkInk;
  while (cursor < bx + innerPadX + usableW - 2) {
    const barW = ((seed + idx * 7) % 3) + 1.4;
    const gapW = ((seed + idx * 11) % 3) + 1.6;
    if (cursor + barW <= bx + innerPadX + usableW) {
      ctx.fillRect(cursor, barTop, barW, barH);
    }
    cursor += barW + gapW;
    idx++;
  }

  ctx.fillStyle = darkInk;
  ctx.font = '700 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`* ${codeText} *`, bx + bw / 2, by + bh - 5);
  ctx.restore();
}

function drawDraevenSealCircle(
  ctx: CanvasRenderingContext2D,
  logoImg: HTMLImageElement | null,
  cx: number,
  cy: number,
  r: number,
  colors: CustomColorScheme
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.fillStyle = shiftHex(colors.panelColor, -0.5);
  ctx.fill();
  ctx.strokeStyle = colors.accentColor;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, cx - (r - 2), cy - (r - 2), (r - 2) * 2, (r - 2) * 2);
    ctx.restore();
  }
  ctx.restore();
}

function drawBaseCardBackdrop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  colors: CustomColorScheme,
  logoImg: HTMLImageElement | null
) {
  const bgDeep = shiftHex(colors.bgColor, -0.62);
  const bgMid = colors.bgColor;
  const bgBright = shiftHex(colors.bgColor, 0.16);

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, bgDeep);
  bgGrad.addColorStop(0.5, bgMid);
  bgGrad.addColorStop(1, bgBright);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const bloom1 = ctx.createRadialGradient(W * 0.22, H * 0.2, 10, W * 0.22, H * 0.2, W * 0.58);
  bloom1.addColorStop(0, hexToRgba(colors.accentColor, 0.26));
  bloom1.addColorStop(1, hexToRgba(bgDeep, 0));
  ctx.fillStyle = bloom1;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric dot texture
  ctx.save();
  ctx.fillStyle = 'rgba(231, 236, 232, 0.08)';
  for (let gx = 40; gx < W; gx += 38) {
    for (let gy = 52; gy < H; gy += 38) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }
  ctx.restore();

  // Holographic Foil Diagonal Streak
  ctx.save();
  const foilGrad = ctx.createLinearGradient(0, 0, W, H);
  foilGrad.addColorStop(0.2, hexToRgba(colors.accentColor, 0));
  foilGrad.addColorStop(0.26, hexToRgba(colors.accentColor, 0.12));
  foilGrad.addColorStop(0.32, 'rgba(231, 236, 232, 0.07)');
  foilGrad.addColorStop(0.38, hexToRgba(colors.accentColor, 0));
  ctx.fillStyle = foilGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Repeated subtle anti-theft DRAEVEN'S watermark
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 8);
  ctx.fillStyle = 'rgba(240, 245, 241, 0.05)';
  ctx.font = `800 ${Math.round(Math.min(W, H) * 0.03)}px Georgia, serif`;
  ctx.textAlign = 'center';
  for (let wx = -W; wx <= W; wx += 420) {
    for (let wy = -H; wy <= H; wy += 210) {
      ctx.fillText("DRAEVEN'S ENTERTAINMENT", wx, wy);
    }
  }
  ctx.restore();

  if (logoImg) {
    ctx.save();
    ctx.globalAlpha = 0.11;
    const wmSize = Math.round(Math.min(W, H) * 0.26);
    ctx.beginPath();
    ctx.arc(W - wmSize * 0.65, H - wmSize * 0.65, wmSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, W - wmSize * 1.15, H - wmSize * 1.15, wmSize, wmSize);
    ctx.restore();
  }
}

// ============================================================================
// STYLE 01: DECO CARD CLASSIC
// ============================================================================
function renderDecoClassicCard({
  ctx,
  W,
  H,
  sizeId,
  colors,
  data,
  logoImg,
  portraitImg,
}: RenderCardContext) {
  drawBaseCardBackdrop(ctx, W, H, colors, logoImg);

  const panelMain = colors.panelColor;
  const panelDark = shiftHex(colors.panelColor, -0.45);
  const valueBarColor = shiftHex(colors.bgColor, 0.16);
  const darkText = shiftHex(colors.panelColor, -0.5);

  const topBarH = 44;
  ctx.fillStyle = panelDark;
  ctx.fillRect(0, 0, W, topBarH);
  ctx.fillStyle = '#E7ECE8';
  ctx.font = '600 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText("✦  ALL RIGHTS RESERVED BY DRAEVEN'S ENTERTAINMENT  ✦", W / 2, 28);
  ctx.textAlign = 'left';

  const drawProfileBlock = (
    px: number,
    py: number,
    pw: number,
    ph: number,
    rows: Array<{ label: string; value: string }>,
    compactMode: boolean
  ) => {
    drawRoundedRectPath(ctx, px, py, pw, ph, 20);
    ctx.fillStyle = panelMain;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E7ECE8';
    ctx.stroke();

    const headerPillW = Math.min(pw - 32, compactMode ? 280 : 320);
    const headerPillH = compactMode ? 44 : 54;
    const headerPillX = px + (pw - headerPillW) / 2;
    const headerPillY = py - headerPillH * 0.45;
    drawRoundedRectPath(ctx, headerPillX, headerPillY, headerPillW, headerPillH, headerPillH / 2);
    ctx.fillStyle = '#F0F5F1';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = darkText;
    ctx.stroke();

    ctx.fillStyle = darkText;
    ctx.font = compactMode ? '800 24px sans-serif' : '800 29px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PROFILE', px + pw / 2, headerPillY + headerPillH * 0.7);

    const startY = py + (compactMode ? 38 : 48);
    const availH = ph - (compactMode ? 48 : 62);
    const slotH = availH / rows.length;
    const padX = Math.max(20, pw * 0.08);
    const labelW = pw - padX * 2;
    const valueW = pw - padX * 1.3;
    const valueX = px + (pw - valueW) / 2;

    rows.forEach((row, idx) => {
      const rowTop = startY + idx * slotH;
      const labelH = Math.min(compactMode ? 28 : 34, slotH * 0.42);
      const valH = Math.min(compactMode ? 32 : 40, slotH * 0.46);

      ctx.fillStyle = '#EEF3EF';
      ctx.fillRect(px + padX, rowTop, labelW, labelH);

      ctx.fillStyle = darkText;
      ctx.font = `700 ${Math.round(labelH * 0.6)}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, row.label, labelW - 16), px + pw / 2, rowTop + labelH * 0.72);

      const valY = rowTop + labelH + 3;
      ctx.fillStyle = valueBarColor;
      ctx.fillRect(valueX, valY, valueW, valH);

      ctx.fillStyle = '#F5FAF6';
      ctx.font = `600 ${Math.round(valH * 0.54)}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, row.value, valueW - 20), px + pw / 2, valY + valH * 0.68);
    });
    ctx.textAlign = 'left';
  };

  const drawOfficialStamp = (sx: number, sy: number, sw: number, sh: number, centered = false) => {
    drawRoundedRectPath(ctx, sx, sy, sw, sh, 12);
    ctx.fillStyle = panelDark;
    ctx.fill();
    ctx.strokeStyle = hexToRgba(colors.accentColor, 0.5);
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const bcW = Math.min(182, Math.max(138, sw * 0.36));
    const bcH = Math.min(54, sh * 0.34);
    const bcX = sx + sw - bcW - (centered ? 22 : 16);
    const bcY = sy + sh - bcH - 14;

    if (logoImg) {
      const logoSz = Math.min(48, Math.max(34, sh * 0.28));
      const brandY = sy + 16;
      ctx.save();
      ctx.beginPath();
      ctx.arc(bcX + logoSz / 2, brandY + logoSz / 2, logoSz / 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(logoImg, bcX, brandY, logoSz, logoSz);
      ctx.restore();
      ctx.fillStyle = '#E7ECE8';
      ctx.font = '700 13px Georgia, serif';
      ctx.fillText("DRAEVEN'S", bcX + logoSz + 8, brandY + logoSz * 0.44);
      ctx.fillStyle = colors.accentColor;
      ctx.font = '600 9.5px monospace';
      ctx.fillText('RVN AGENCY', bcX + logoSz + 8, brandY + logoSz * 0.78);
    }

    drawCollectorBarcode(ctx, bcX, bcY, bcW, bcH, data.sealCode, colors);

    ctx.fillStyle = '#F0F5F1';
    const fontSize = Math.min(44, Math.round(sh * 0.235));
    ctx.font = `800 ${fontSize}px sans-serif`;
    const textX = sx + 22;
    const lineStep = fontSize * 1.04;
    const firstLineY = sy + (sh - lineStep * 2.45) / 2 + fontSize * 0.6;
    ctx.fillText('Official', textX, firstLineY);
    ctx.fillText('Identity', textX, firstLineY + lineStep);
    ctx.fillText('Card', textX, firstLineY + lineStep * 2);
  };

  const profileRows = [
    { label: 'FANTASY NAME', value: data.callName },
    { label: 'WILAYAH & SEKTOR', value: data.dominionText },
    { label: 'POSISI / DIVISI', value: data.division },
    { label: 'NAMA · SEAL ID', value: `${data.traineeName} · ${data.sealCode}` },
  ];

  if (sizeId === '1:1' || sizeId === '5:3') {
    const isLandscape = sizeId === '5:3';
    const photoX = 48;
    const photoY = topBarH + (isLandscape ? 32 : 52);
    const photoW = isLandscape ? 430 : 548;
    const photoH = H - photoY - (isLandscape ? 42 : 54);

    drawRoundedRectPath(ctx, photoX, photoY, photoW, photoH, 16);
    ctx.fillStyle = '#E7ECE8';
    ctx.fill();
    drawCoverImageInRoundedRect(ctx, portraitImg, photoX + 12, photoY + 12, photoW - 24, photoH - 24, 10, colors);

    drawWashiTape(ctx, photoX + photoW - 22, photoY + 14, 0.62, 118, 28, colors);
    drawWashiTape(ctx, photoX + 26, photoY + photoH - 22, -0.58, 98, 24, colors);
    drawStarburstSticker(ctx, photoX + photoW - 44, photoY + 76, isLandscape ? 26 : 32, 'OFFICIAL', colors);

    const pillW = Math.min(photoW - 44, isLandscape ? 310 : 380);
    const pillH = isLandscape ? 48 : 58;
    const pillX = photoX + (photoW - pillW) / 2;
    const pillY = photoY + photoH - pillH * 0.56;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = '#F0F5F1';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = darkText;
    ctx.stroke();

    ctx.fillStyle = darkText;
    ctx.font = isLandscape ? '800 22px sans-serif' : '800 27px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(clipAndFitText(ctx, data.faceClaimLabel, pillW - 32), pillX + pillW / 2, pillY + pillH * 0.67);
    ctx.textAlign = 'left';

    const rightX = photoX + photoW + 24;
    const rightW = W - rightX - 36;
    const stampH = isLandscape ? 148 : 210;
    const profileH = photoH - stampH - 18;

    drawProfileBlock(rightX, photoY, rightW, profileH, profileRows, isLandscape);
    drawOfficialStamp(rightX, photoY + profileH + 18, rightW, stampH);
  } else {
    const isStory = sizeId === '9:16';
    const padX = 56;
    const contentW = W - padX * 2;
    const photoY = topBarH + (isStory ? 64 : 48);
    const photoH = isStory ? 740 : 540;

    drawRoundedRectPath(ctx, padX, photoY, contentW, photoH, 20);
    ctx.fillStyle = '#E7ECE8';
    ctx.fill();
    drawCoverImageInRoundedRect(ctx, portraitImg, padX + 14, photoY + 14, contentW - 28, photoH - 28, 12, colors);

    drawWashiTape(ctx, padX + contentW - 26, photoY + 18, 0.62, 132, 32, colors);
    drawStarburstSticker(ctx, padX + contentW - 52, photoY + 90, 34, 'OFFICIAL', colors);

    const pillW = Math.min(contentW - 80, 480);
    const pillH = 64;
    const pillX = padX + (contentW - pillW) / 2;
    const pillY = photoY + photoH - pillH * 0.56;
    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = '#F0F5F1';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = darkText;
    ctx.stroke();

    ctx.fillStyle = darkText;
    ctx.font = '800 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(clipAndFitText(ctx, data.faceClaimLabel, pillW - 36), pillX + pillW / 2, pillY + pillH * 0.67);
    ctx.textAlign = 'left';

    const profileY = photoY + photoH + (isStory ? 68 : 48);
    const stampH = isStory ? 210 : 175;
    const profileH = H - profileY - stampH - (isStory ? 88 : 72);
    const rows = isStory
      ? [...profileRows, { label: 'KOORDINAT AKURAT', value: data.coordText }]
      : profileRows;
    drawProfileBlock(padX, profileY, contentW, profileH, rows, false);
    drawOfficialStamp(padX, profileY + profileH + 22, contentW, stampH, true);
  }
}

// ============================================================================
// STYLE 02: OBSIDIAN VIP PASS (Lanyard Slot + Beveled Metallic Architecture)
// ============================================================================
function renderObsidianVipCard({
  ctx,
  W,
  H,
  sizeId,
  colors,
  data,
  logoImg,
  portraitImg,
}: RenderCardContext) {
  drawBaseCardBackdrop(ctx, W, H, colors, logoImg);

  const panelDark = shiftHex(colors.panelColor, -0.58);
  const accent = colors.accentColor;
  const isWide = sizeId === '5:3' || sizeId === '1:1';

  // Outer Double Metallic Card Border
  const m = 24;
  drawRoundedRectPath(ctx, m, m, W - m * 2, H - m * 2, 26);
  ctx.fillStyle = hexToRgba(panelDark, 0.86);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = hexToRgba(accent, 0.72);
  ctx.stroke();

  drawRoundedRectPath(ctx, m + 10, m + 10, W - (m + 10) * 2, H - (m + 10) * 2, 20);
  ctx.strokeStyle = 'rgba(231, 236, 232, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Top Lanyard Punch Slot Graphic + Agency Classification
  const slotW = 136;
  const slotH = 22;
  drawRoundedRectPath(ctx, W / 2 - slotW / 2, m + 20, slotW, slotH, slotH / 2);
  ctx.fillStyle = '#050806';
  ctx.fill();
  ctx.strokeStyle = hexToRgba(accent, 0.65);
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText("DRAEVEN'S ENTERTAINMENT  ·  VIP AGENCY CREDENTIAL", W / 2, m + 64);
  ctx.textAlign = 'left';

  const pad = m + 36;
  const contentTop = m + 88;
  const contentH = H - contentTop - pad;

  const specRows = [
    { k: 'FANTASY IDENTITY', v: data.callName },
    { k: 'FACE CLAIM UNIT', v: data.faceClaimLabel },
    { k: 'DOMINION · SECTOR', v: data.dominionText },
    { k: 'DIVISI RESMI', v: data.division },
    { k: 'TRAINEE · KOORDINAT', v: `${data.traineeName} · ${data.coordText}` },
  ];

  if (isWide) {
    const is53 = sizeId === '5:3';
    const photoW = is53 ? 350 : 410;
    const photoH = contentH - 18;

    // Arched Metallic Portrait Frame
    ctx.save();
    drawRoundedRectPath(ctx, pad - 4, contentTop - 4, photoW + 8, photoH + 8, photoW * 0.45);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    drawCoverImageInRoundedRect(ctx, portraitImg, pad, contentTop, photoW, photoH, photoW * 0.44, colors);
    drawDraevenSealCircle(ctx, logoImg, pad + photoW - 32, contentTop + photoH - 36, 40, colors);

    // Right Data Grid + Barcode
    const rightX = pad + photoW + 34;
    const rightW = W - rightX - pad;

    ctx.fillStyle = '#F0F5F1';
    ctx.font = `800 ${is53 ? 38 : 44}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, rightW), rightX, contentTop + 42);

    ctx.fillStyle = accent;
    ctx.font = '700 13px monospace';
    ctx.fillText(`SEAL ID: ${data.sealCode}  ·  THE WORLD BENEATH`, rightX, contentTop + 68);

    const gridTop = contentTop + 90;
    const barcodeH = 66;
    const gridH = contentH - 90 - barcodeH - 18;
    const rowH = gridH / specRows.length;

    specRows.forEach((row, idx) => {
      const ry = gridTop + idx * rowH;
      ctx.strokeStyle = 'rgba(231, 236, 232, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rightX, ry + rowH - 4);
      ctx.lineTo(rightX + rightW, ry + rowH - 4);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '700 11px monospace';
      ctx.fillText(row.k, rightX, ry + 18);

      ctx.fillStyle = '#E7ECE8';
      ctx.font = `600 ${is53 ? 17 : 20}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, row.v, rightW), rightX, ry + 42);
    });

    const bcY = contentTop + contentH - barcodeH;
    drawCollectorBarcode(ctx, rightX, bcY, rightW, barcodeH, data.sealCode, colors);
  } else {
    const isStory = sizeId === '9:16';
    const contentW = W - pad * 2;
    const photoW = isStory ? 560 : 470;
    const photoH = isStory ? 660 : 500;
    const photoX = W / 2 - photoW / 2;

    ctx.save();
    drawRoundedRectPath(ctx, photoX - 5, contentTop - 5, photoW + 10, photoH + 10, photoW * 0.46);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.restore();

    drawCoverImageInRoundedRect(ctx, portraitImg, photoX, contentTop, photoW, photoH, photoW * 0.45, colors);
    drawDraevenSealCircle(ctx, logoImg, photoX + photoW - 36, contentTop + photoH - 36, 46, colors);

    const nameY = contentTop + photoH + (isStory ? 62 : 52);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F0F5F1';
    ctx.font = `800 ${isStory ? 54 : 46}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, contentW), W / 2, nameY);

    ctx.fillStyle = accent;
    ctx.font = '700 15px monospace';
    ctx.fillText(`FACE CLAIM: ${data.faceClaimLabel}  ·  ${data.sealCode}`, W / 2, nameY + 32);
    ctx.textAlign = 'left';

    const gridTop = nameY + 58;
    const bcH = 74;
    const gridH = H - pad - bcH - 22 - gridTop;
    const rowH = gridH / specRows.length;

    specRows.forEach((row, idx) => {
      const ry = gridTop + idx * rowH;
      ctx.strokeStyle = 'rgba(231, 236, 232, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, ry + rowH - 4);
      ctx.lineTo(pad + contentW, ry + rowH - 4);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '700 12px monospace';
      ctx.fillText(row.k, pad, ry + 20);

      ctx.fillStyle = '#E7ECE8';
      ctx.font = `600 ${isStory ? 23 : 20}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, row.v, contentW), pad, ry + 50);
    });

    drawCollectorBarcode(ctx, pad, H - pad - bcH, contentW, bcH, data.sealCode, colors);
  }
}

// ============================================================================
// STYLE 03: SOVEREIGN EDITORIAL DOSSIER (Full-Bleed Portrait + Giant Typography)
// ============================================================================
function renderSovereignEditorialCard({
  ctx,
  W,
  H,
  sizeId,
  colors,
  data,
  logoImg,
  portraitImg,
}: RenderCardContext) {
  const bgDeep = shiftHex(colors.bgColor, -0.72);
  const panelDark = shiftHex(colors.panelColor, -0.52);
  const accent = colors.accentColor;
  const tintFactor = Math.max(0, Math.min(1, colors.photoTintStrength / 100));

  ctx.fillStyle = bgDeep;
  ctx.fillRect(0, 0, W, H);

  const isWide = sizeId === '5:3' || sizeId === '1:1';

  // Full/dominant bleed portrait on left (wide) or top (portrait)
  if (portraitImg) {
    ctx.save();
    const imgBoxW = isWide ? W * 0.64 : W;
    const imgBoxH = isWide ? H : H * 0.64;
    const s = Math.max(imgBoxW / portraitImg.width, imgBoxH / portraitImg.height);
    const dw = portraitImg.width * s;
    const dh = portraitImg.height * s;
    ctx.drawImage(portraitImg, (imgBoxW - dw) / 2, (imgBoxH - dh) / 2, dw, dh);

    // Rich custom color tint + fade scrim into dark editorial canvas
    const tintOverlay = ctx.createLinearGradient(0, 0, isWide ? imgBoxW : 0, isWide ? 0 : imgBoxH);
    tintOverlay.addColorStop(0, hexToRgba(colors.bgColor, 0.35 * tintFactor));
    tintOverlay.addColorStop(0.55, hexToRgba(colors.panelColor, 0.4 * tintFactor));
    tintOverlay.addColorStop(0.88, hexToRgba(bgDeep, 0.92));
    tintOverlay.addColorStop(1, bgDeep);
    ctx.fillStyle = tintOverlay;
    ctx.fillRect(0, 0, imgBoxW + 4, imgBoxH + 4);
    ctx.restore();
  } else {
    drawBaseCardBackdrop(ctx, W, H, colors, logoImg);
  }

  // Editorial Vertical & Border Hairlines
  ctx.save();
  ctx.strokeStyle = hexToRgba(accent, 0.45);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  drawSparkleStar(ctx, 36, 36, 10, accent, accent, 0.9);
  drawSparkleStar(ctx, W - 36, 36, 10, '#F0F5F1', accent, 0.9);
  ctx.restore();

  // Top Editorial Masthead
  ctx.fillStyle = '#F0F5F1';
  ctx.font = '700 13px monospace';
  ctx.fillText("DRAEVEN'S ENTERTAINMENT  ·  SOVEREIGN ARCHIVE", 46, 54);
  ctx.textAlign = 'right';
  ctx.fillStyle = accent;
  ctx.fillText(`SERIES ${data.sealCode}`, W - 46, 54);
  ctx.textAlign = 'left';

  if (isWide) {
    const rightX = Math.round(W * 0.46);
    const rightW = W - rightX - 48;

    // Giant overlapping serif display headline
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${sizeId === '5:3' ? 74 : 86}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, rightW), rightX, H * 0.25);
    ctx.restore();

    ctx.fillStyle = accent;
    ctx.font = 'italic 700 22px Georgia, serif';
    ctx.fillText(clipAndFitText(ctx, `FC: ${data.faceClaimLabel}`, rightW), rightX, H * 0.25 + 36);

    // Translucent Obsidian Dossier Card
    const cardY = H * 0.36;
    const cardH = H - cardY - 48;
    drawRoundedRectPath(ctx, rightX, cardY, rightW, cardH, 18);
    ctx.fillStyle = hexToRgba(panelDark, 0.88);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.55);
    ctx.lineWidth = 1.8;
    ctx.stroke();

    const rows = [
      { l: 'DOMINION', v: data.dominionText },
      { l: 'POSISI', v: data.division },
      { l: 'TRAINEE', v: data.traineeName },
      { l: 'KOORDINAT', v: data.coordText },
    ];
    const rowStep = (cardH - 96) / rows.length;
    rows.forEach((r, idx) => {
      const ry = cardY + 28 + idx * rowStep;
      ctx.fillStyle = accent;
      ctx.font = '700 11px monospace';
      ctx.fillText(r.l, rightX + 24, ry);
      ctx.fillStyle = '#F0F5F1';
      ctx.font = `600 ${sizeId === '5:3' ? 17 : 21}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, r.v, rightW - 48), rightX + 24, ry + 26);
    });

    drawDraevenSealCircle(ctx, logoImg, 78, H - 78, 34, colors);
    drawCollectorBarcode(ctx, rightX + 24, cardY + cardH - 68, rightW - 48, 52, data.sealCode, colors);
  } else {
    const isStory = sizeId === '9:16';
    const padX = 48;
    const contentW = W - padX * 2;
    const titleY = H * (isStory ? 0.5 : 0.46);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${isStory ? 96 : 82}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, contentW), padX, titleY);
    ctx.restore();

    ctx.fillStyle = accent;
    ctx.font = 'italic 700 26px Georgia, serif';
    ctx.fillText(clipAndFitText(ctx, `Face Claim · ${data.faceClaimLabel}`, contentW), padX, titleY + 42);

    const cardY = titleY + 72;
    const cardH = H - cardY - 48;
    drawRoundedRectPath(ctx, padX, cardY, contentW, cardH, 22);
    ctx.fillStyle = hexToRgba(panelDark, 0.9);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(accent, 0.6);
    ctx.lineWidth = 2;
    ctx.stroke();

    const rows = [
      { l: 'WILAYAH & SEKTOR', v: data.dominionText },
      { l: 'POSISI / DIVISI', v: data.division },
      { l: 'NAMA TRAINEE', v: data.traineeName },
      { l: 'KOORDINAT DIMENSI', v: data.coordText },
    ];
    const rowStep = (cardH - 122) / rows.length;
    rows.forEach((r, idx) => {
      const ry = cardY + 34 + idx * rowStep;
      ctx.fillStyle = accent;
      ctx.font = '700 13px monospace';
      ctx.fillText(r.l, padX + 30, ry);
      ctx.fillStyle = '#F0F5F1';
      ctx.font = `600 ${isStory ? 26 : 23}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, r.v, contentW - 60), padX + 30, ry + 34);
    });

    drawDraevenSealCircle(ctx, logoImg, padX + 46, cardY + cardH - 54, 34, colors);
    drawCollectorBarcode(ctx, padX + 102, cardY + cardH - 86, contentW - 132, 64, data.sealCode, colors);
  }
}

// ============================================================================
// STYLE 04: ARCANE PORTAL TICKET (Perforated Stub + Resonance Spectrum)
// ============================================================================
function renderArcaneTicketCard({
  ctx,
  W,
  H,
  sizeId,
  colors,
  data,
  logoImg,
  portraitImg,
}: RenderCardContext) {
  drawBaseCardBackdrop(ctx, W, H, colors, logoImg);

  const panelDark = shiftHex(colors.panelColor, -0.56);
  const accent = colors.accentColor;
  const isWide = sizeId === '5:3' || sizeId === '1:1';

  const pad = 28;
  drawRoundedRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 22);
  ctx.fillStyle = hexToRgba(panelDark, 0.9);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (isWide) {
    // Vertical Perforation Line at 72% width
    const perfX = Math.round(W * 0.72);
    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, 0.55);
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(perfX, pad + 18);
    ctx.lineTo(perfX, H - pad - 18);
    ctx.stroke();
    ctx.restore();

    // Ticket notches top & bottom at perfX
    [pad, H - pad].forEach((ny) => {
      ctx.beginPath();
      ctx.arc(perfX, ny, 14, 0, Math.PI * 2);
      ctx.fillStyle = shiftHex(colors.bgColor, -0.62);
      ctx.fill();
    });

    // Main Ticket Body (Left 72%)
    const leftPad = pad + 26;
    const photoW = sizeId === '5:3' ? 250 : 300;
    const photoH = H - pad * 2 - 52;
    drawCoverImageInRoundedRect(ctx, portraitImg, leftPad, pad + 26, photoW, photoH, 16, colors);
    drawStarburstSticker(ctx, leftPad + 36, pad + 62, 24, 'PASS', colors);

    const infoX = leftPad + photoW + 24;
    const infoW = perfX - infoX - 22;

    ctx.fillStyle = accent;
    ctx.font = '700 12px monospace';
    ctx.fillText('PORTAL BOARDING PASS  ·  RVN', infoX, pad + 48);

    ctx.fillStyle = '#F0F5F1';
    ctx.font = `900 ${sizeId === '5:3' ? 36 : 44}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, infoW), infoX, pad + 94);

    ctx.fillStyle = 'rgba(231, 236, 232, 0.8)';
    ctx.font = '600 14px sans-serif';
    ctx.fillText(clipAndFitText(ctx, `FC: ${data.faceClaimLabel}`, infoW), infoX, pad + 122);

    const fields = [
      { l: 'DOMINION & SECTOR', v: data.dominionText },
      { l: 'DIVISION', v: data.division },
      { l: 'TRAINEE', v: data.traineeName },
      { l: 'COORDINATES', v: data.coordText },
    ];
    const startY = pad + 150;
    const stepY = (H - pad - 40 - startY) / fields.length;
    fields.forEach((f, idx) => {
      const fy = startY + idx * stepY;
      ctx.fillStyle = accent;
      ctx.font = '700 10.5px monospace';
      ctx.fillText(f.l, infoX, fy);
      ctx.fillStyle = '#F0F5F1';
      ctx.font = `600 ${sizeId === '5:3' ? 16 : 19}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, f.v, infoW), infoX, fy + 24);
    });

    // Right Ticket Stub (28%)
    const stubX = perfX + 20;
    const stubW = W - pad - 20 - stubX;
    drawDraevenSealCircle(ctx, logoImg, stubX + stubW / 2, pad + 92, 46, colors);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#F0F5F1';
    ctx.font = '800 18px Georgia, serif';
    ctx.fillText("DRAEVEN'S", stubX + stubW / 2, pad + 166);
    ctx.fillStyle = accent;
    ctx.font = '700 12px monospace';
    ctx.fillText(data.sealCode, stubX + stubW / 2, pad + 188);

    // Resonance Spectrum Bars inside Stub
    const specY = pad + 218;
    const bars = [14, 28, 42, 22, 48, 34, 18, 40, 26, 16];
    const barGap = stubW / (bars.length + 1);
    ctx.fillStyle = accent;
    bars.forEach((bh, i) => {
      ctx.fillRect(stubX + barGap * (i + 0.7), specY + (52 - bh) / 2, 5, bh);
    });

    ctx.textAlign = 'left';
    drawCollectorBarcode(ctx, stubX, H - pad - 88, stubW, 64, data.sealCode, colors);
  } else {
    // Portrait Ticket (3:4 & 9:16): Horizontal Perforation Stub at Bottom
    const isStory = sizeId === '9:16';
    const perfY = Math.round(H * 0.78);
    ctx.save();
    ctx.strokeStyle = hexToRgba(accent, 0.55);
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(pad + 18, perfY);
    ctx.lineTo(W - pad - 18, perfY);
    ctx.stroke();
    ctx.restore();

    [pad, W - pad].forEach((nx) => {
      ctx.beginPath();
      ctx.arc(nx, perfY, 14, 0, Math.PI * 2);
      ctx.fillStyle = shiftHex(colors.bgColor, -0.62);
      ctx.fill();
    });

    const innerPad = pad + 30;
    const innerW = W - innerPad * 2;
    const photoH = isStory ? 660 : 470;

    drawCoverImageInRoundedRect(ctx, portraitImg, innerPad, innerPad, innerW, photoH, 20, colors);
    drawStarburstSticker(ctx, innerPad + innerW - 44, innerPad + 48, 32, 'PASS', colors);

    const textTop = innerPad + photoH + 46;
    ctx.fillStyle = accent;
    ctx.font = '700 14px monospace';
    ctx.fillText("DRAEVEN'S PORTAL TICKET  ·  OFFICIAL ID", innerPad, textTop);

    ctx.fillStyle = '#F0F5F1';
    ctx.font = `900 ${isStory ? 54 : 46}px Georgia, serif`;
    ctx.fillText(clipAndFitText(ctx, data.callName, innerW), innerPad, textTop + 52);

    const rows = [
      { l: 'FACE CLAIM', v: data.faceClaimLabel },
      { l: 'DOMINION & SECTOR', v: data.dominionText },
      { l: 'POSISI / DIVISI', v: data.division },
      { l: 'TRAINEE · KOORDINAT', v: `${data.traineeName} · ${data.coordText}` },
    ];
    const rowStart = textTop + 82;
    const rowStep = (perfY - 18 - rowStart) / rows.length;
    rows.forEach((r, idx) => {
      const ry = rowStart + idx * rowStep;
      ctx.fillStyle = accent;
      ctx.font = '700 12px monospace';
      ctx.fillText(r.l, innerPad, ry);
      ctx.fillStyle = '#E7ECE8';
      ctx.font = `600 ${isStory ? 23 : 20}px sans-serif`;
      ctx.fillText(clipAndFitText(ctx, r.v, innerW), innerPad, ry + 28);
    });

    // Bottom Collector Ticket Stub
    const stubH = H - pad - perfY;
    drawDraevenSealCircle(ctx, logoImg, innerPad + 46, perfY + stubH / 2, 42, colors);
    ctx.fillStyle = '#F0F5F1';
    ctx.font = '800 22px Georgia, serif';
    ctx.fillText("DRAEVEN'S", innerPad + 106, perfY + stubH * 0.44);
    ctx.fillStyle = accent;
    ctx.font = '700 13px monospace';
    ctx.fillText(data.sealCode, innerPad + 106, perfY + stubH * 0.66);

    drawCollectorBarcode(ctx, W - innerPad - 280, perfY + stubH / 2 - 36, 280, 72, data.sealCode, colors);
  }
}

export function renderIdentityCardTemplate(rc: RenderCardContext) {
  switch (rc.styleId) {
    case 'obsidian-vip':
      renderObsidianVipCard(rc);
      break;
    case 'sovereign-dossier':
      renderSovereignEditorialCard(rc);
      break;
    case 'arcane-ticket':
      renderArcaneTicketCard(rc);
      break;
    case 'decocard-classic':
    default:
      renderDecoClassicCard(rc);
      break;
  }
}
