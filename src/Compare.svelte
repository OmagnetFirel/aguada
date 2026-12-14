<script lang="ts">
  // Before/after wipe: the study is drawn over the original and clipped at
  // the handle, so the painter can slide between photo and values.
  import { paint, pixelAt } from './lib/paint';

  type Props = {
    before: Uint8ClampedArray;
    after: Uint8ClampedArray;
    width: number;
    height: number;
    grid?: number;
    beforeLabel: string;
    afterLabel: string;
    onpoint?: (i: number | null) => void;
  };
  let { before, after, width, height, grid = 0, beforeLabel, afterLabel, onpoint }: Props = $props();
  let a: HTMLCanvasElement;
  let b: HTMLCanvasElement;
  let box: HTMLDivElement;
  let pos = $state(50);
  let dragging = false;

  $effect(() => paint(a, before, width, height, grid));
  $effect(() => paint(b, after, width, height, grid));

  function setFrom(e: PointerEvent) {
    const r = box.getBoundingClientRect();
    pos = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
  }
  function down(e: PointerEvent) {
    dragging = true;
    box.setPointerCapture(e.pointerId);
    setFrom(e);
  }
  function move(e: PointerEvent) {
    if (dragging) setFrom(e);
    onpoint?.(pixelAt(e, box, width, height));
  }
  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft') pos = Math.max(0, pos - 5);
    if (e.key === 'ArrowRight') pos = Math.min(100, pos + 5);
  }
</script>

<div
  class="cmp"
  bind:this={box}
  style:aspect-ratio="{width} / {height}"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={() => (dragging = false)}
  onpointerleave={() => onpoint?.(null)}
  role="slider"
  tabindex="0"
  aria-label="{beforeLabel} / {afterLabel}"
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={Math.round(pos)}
  onkeydown={key}
>
  <canvas bind:this={a}></canvas>
  <canvas bind:this={b} style:clip-path="inset(0 0 0 {pos}%)"></canvas>
  <div class="handle" style:left="{pos}%"><span>‹ ›</span></div>
  <em class="tag l">{beforeLabel}</em>
  <em class="tag r">{afterLabel}</em>
</div>

<style>
  .cmp {
    position: relative;
    width: 100%;
    cursor: ew-resize;
    touch-action: none;
    user-select: none;
    overflow: hidden;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .handle {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 2px;
    margin-left: -1px;
    background: var(--sheet);
    box-shadow: 0 0 0 1px rgb(30 37 51 / 0.25);
  }
  .handle span {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--sheet);
    box-shadow: var(--shadow);
    display: grid;
    place-items: center;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--ink);
    letter-spacing: 0.08em;
  }
  .tag {
    position: absolute;
    top: 0.6rem;
    font-family: var(--serif);
    font-size: 0.8rem;
    background: rgb(252 250 245 / 0.85);
    padding: 0.15rem 0.55rem;
    border-radius: 999px;
    pointer-events: none;
  }
  .tag.l {
    left: 0.6rem;
  }
  .tag.r {
    right: 0.6rem;
  }
</style>
