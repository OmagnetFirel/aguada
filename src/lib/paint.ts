/** Draw RGBA pixels into a canvas, with an optional n×n drawing grid. */
export function paint(canvas: HTMLCanvasElement, pixels: Uint8ClampedArray, w: number, h: number, grid = 0) {
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const g = canvas.getContext('2d')!;
  g.putImageData(new ImageData(new Uint8ClampedArray(pixels), w, h), 0, 0);
  if (grid > 1) {
    g.strokeStyle = 'rgba(181, 86, 47, 0.8)';
    g.lineWidth = Math.max(1, w / 650);
    g.setLineDash([Math.max(4, w / 120), Math.max(3, w / 200)]);
    g.beginPath();
    for (let k = 1; k < grid; k++) {
      const x = Math.round((k * w) / grid) + 0.5;
      const y = Math.round((k * h) / grid) + 0.5;
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.moveTo(0, y);
      g.lineTo(w, y);
    }
    g.stroke();
  }
}

/** Index of the pixel under a pointer event, or null outside the image. */
export function pixelAt(e: PointerEvent, el: Element, w: number, h: number): number | null {
  const r = el.getBoundingClientRect();
  const x = Math.floor(((e.clientX - r.left) / r.width) * w);
  const y = Math.floor(((e.clientY - r.top) / r.height) * h);
  return x >= 0 && y >= 0 && x < w && y < h ? y * w + x : null;
}

/** Save pixels as a PNG download. */
export function downloadPng(pixels: Uint8ClampedArray, w: number, h: number, name: string) {
  const c = document.createElement('canvas');
  paint(c, pixels, w, h);
  c.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, 'image/png');
}
