// A small procedural landscape so the app can be tried without a photo.
// Drawn in code, so there are no image rights to worry about.
export function drawSample(w = 720, h = 480): ImageData {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;

  const sky = g.createLinearGradient(0, 0, 0, h * 0.6);
  sky.addColorStop(0, '#3f6fa3');
  sky.addColorStop(1, '#c9dceb');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);

  // sun and clouds: the brightest whites
  g.fillStyle = '#fffdf4';
  g.beginPath();
  g.arc(w * 0.76, h * 0.2, h * 0.07, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  for (const [x, y, r] of [
    [0.18, 0.16, 0.05],
    [0.24, 0.14, 0.065],
    [0.31, 0.17, 0.045],
  ])
    g.beginPath(), g.arc(w * x, h * y, h * r, 0, Math.PI * 2), g.fill();

  // far mountains, near hills
  const ridge = (base: number, amp: number, freq: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const t = x / w;
      g.lineTo(x, h * base - h * amp * (Math.sin(t * freq) * 0.6 + Math.sin(t * freq * 2.7 + 1) * 0.4));
    }
    g.lineTo(w, h);
    g.fill();
  };
  ridge(0.5, 0.12, 7, '#7d8fa8');
  ridge(0.6, 0.08, 11, '#4e6a4f');

  // lake
  const lake = g.createLinearGradient(0, h * 0.66, 0, h);
  lake.addColorStop(0, '#6f93b3');
  lake.addColorStop(1, '#264463');
  g.fillStyle = lake;
  g.fillRect(0, h * 0.66, w, h * 0.34);

  // thin sparkles on the water: candidates for masking fluid
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const y = h * (0.72 + (i % 7) * 0.035);
    const x = w * (0.62 + ((i * 37) % 23) / 100);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w * 0.04, y);
    g.stroke();
  }

  // boat with a white sail
  g.fillStyle = '#2a1d17';
  g.beginPath();
  g.moveTo(w * 0.3, h * 0.8);
  g.lineTo(w * 0.42, h * 0.8);
  g.lineTo(w * 0.4, h * 0.84);
  g.lineTo(w * 0.32, h * 0.84);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(w * 0.36, h * 0.79);
  g.lineTo(w * 0.36, h * 0.63);
  g.lineTo(w * 0.41, h * 0.79);
  g.fill();

  // foreground shore, the darkest value
  g.fillStyle = '#1c2a1e';
  g.beginPath();
  g.moveTo(0, h);
  g.lineTo(0, h * 0.86);
  g.quadraticCurveTo(w * 0.15, h * 0.82, w * 0.28, h * 0.92);
  g.lineTo(w * 0.28, h);
  g.fill();

  return g.getImageData(0, 0, w, h);
}

/** Load a picture file, scaled so its long side is at most `max` px. */
export async function loadImage(file: Blob, max = 900): Promise<ImageData> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * s));
  const h = Math.max(1, Math.round(bmp.height * s));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return g.getImageData(0, 0, w, h);
}
