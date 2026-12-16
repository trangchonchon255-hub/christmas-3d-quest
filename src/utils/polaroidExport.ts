export interface PolaroidResult {
  dataUrl: string;
  filename: string;
}

function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function capturePolaroidPNG({
  playerName,
  partnerName,
  memoriesCount,
}: {
  playerName: string;
  partnerName: string;
  memoriesCount: number;
}): PolaroidResult | null {
  const glCanvas = document.querySelector('canvas');
  if (!glCanvas) return null;

  const width = 1080;
  const height = 1320;
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#faf8f5';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#e7e2d8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, width - 4, height - 4);

  const padX = 60;
  const padY = 64;
  const photoSize = 960;

  const srcW = glCanvas.width || glCanvas.clientWidth;
  const srcH = glCanvas.height || glCanvas.clientHeight;
  const minDim = Math.min(srcW, srcH);
  const sx = Math.max(0, (srcW - minDim) / 2);
  const sy = Math.max(0, (srcH - minDim) / 2);

  ctx.save();
  ctx.beginPath();
  ctx.rect(padX, padY, photoSize, photoSize);
  ctx.clip();
  ctx.drawImage(
    glCanvas,
    sx,
    sy,
    minDim,
    minDim,
    padX,
    padY,
    photoSize,
    photoSize
  );
  ctx.restore();

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(padX, padY, photoSize, photoSize);

  drawMiniStar(ctx, 118, 1110, 14, '#d97706');
  drawMiniStar(ctx, 962, 1110, 14, '#d97706');
  drawMiniStar(ctx, 150, 1215, 9, '#e11d48');
  drawMiniStar(ctx, 930, 1215, 9, '#e11d48');

  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px "Playfair Display", Georgia, serif';
  const coupleText = `${playerName || 'Bạn'} ♥ ${partnerName || 'Người ấy'}`;
  ctx.fillText(coupleText, width / 2, 1125);

  const year = new Date().getFullYear();
  ctx.fillStyle = '#64748b';
  ctx.font = '500 28px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(
    `Giáng Sinh 25.12.${year}  •  ${memoriesCount} Kỷ niệm trên đỉnh núi tuyết`,
    width / 2,
    1192
  );

  ctx.fillStyle = '#b45309';
  ctx.font = 'italic 24px "Playfair Display", Georgia, serif';
  ctx.fillText('Christmas Mountain Treasure Quest 3D ✨', width / 2, 1252);

  const dataUrl = out.toDataURL('image/png');
  const safeA = (playerName || 'Ban').replace(/[^a-zA-Z0-9\u00C0-\u024F_-]/g, '');
  const safeB = (partnerName || 'NguoiAy').replace(/[^a-zA-Z0-9\u00C0-\u024F_-]/g, '');
  const filename = `Polaroid-GiangSinh-${safeA}-${safeB}.png`;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { dataUrl, filename };
}

export function exportWishCardPNG({
  playerName,
  partnerName,
  wishText,
}: {
  playerName: string;
  partnerName: string;
  wishText: string;
}): PolaroidResult | null {
  const size = 1080;
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d');
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#070d24');
  bg.addColorStop(0.55, '#171133');
  bg.addColorStop(1, '#2b0f26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 65; i++) {
    const sx = ((i * 193) % 980) + 50;
    const sy = ((i * 317) % 980) + 50;
    const r = (i % 4) + 2;
    drawMiniStar(
      ctx,
      sx,
      sy,
      r * 2.2,
      i % 2 === 0 ? 'rgba(253,230,138,0.55)' : 'rgba(253,164,175,0.45)'
    );
  }

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, size - 96, size - 96);
  ctx.strokeStyle = 'rgba(253, 164, 175, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, size - 132, size - 132);

  const orbGrad = ctx.createRadialGradient(540, 220, 12, 540, 220, 110);
  orbGrad.addColorStop(0, '#fffbeb');
  orbGrad.addColorStop(0.35, '#fbbf24');
  orbGrad.addColorStop(0.7, 'rgba(244, 63, 94, 0.35)');
  orbGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(540, 220, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 46px "Playfair Display", Georgia, serif';
  ctx.fillText('Quả Cầu Ước Nguyện Giáng Sinh', size / 2, 375);

  ctx.fillStyle = '#fda4af';
  ctx.font = '600 32px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(
    `Từ ${playerName || 'Bạn'} gửi ${partnerName || 'Người ấy'} ♥`,
    size / 2,
    435
  );

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic 38px "Playfair Display", Georgia, serif';
  const words = (
    wishText.trim() || 'Chúc chúng mình mãi bình an và hạnh phúc bên nhau!'
  ).split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 800) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const startY = 560 - Math.min(lines.length, 6) * 20;
  lines.slice(0, 7).forEach((ln, idx) => {
    ctx.fillText(ln, size / 2, startY + idx * 58);
  });

  ctx.fillStyle = 'rgba(253, 230, 138, 0.78)';
  ctx.font = '500 24px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(
    `Christmas Mountain Treasure Quest 3D • ${new Date().toLocaleDateString('vi-VN')}`,
    size / 2,
    972
  );

  const dataUrl = out.toDataURL('image/png');
  const filename = `UocNguyen-GiangSinh-${Date.now()}.png`;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { dataUrl, filename };
}
