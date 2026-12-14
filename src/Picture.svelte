<script lang="ts">
  import { paint, pixelAt } from './lib/paint';

  type Props = {
    pixels: Uint8ClampedArray;
    width: number;
    height: number;
    grid?: number;
    label: string;
    caption?: boolean;
    onpoint?: (i: number | null) => void;
  };
  let { pixels, width, height, grid = 0, label, caption = true, onpoint }: Props = $props();
  let canvas: HTMLCanvasElement;

  $effect(() => paint(canvas, pixels, width, height, grid));
</script>

<figure>
  <canvas
    bind:this={canvas}
    aria-label={label}
    onpointermove={(e) => onpoint?.(pixelAt(e, canvas, width, height))}
    onpointerleave={() => onpoint?.(null)}
  ></canvas>
  {#if caption}<figcaption>{label}</figcaption>{/if}
</figure>

<style>
  figure {
    margin: 0;
    min-width: 0;
  }
  canvas {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    font-family: var(--serif);
    font-style: italic;
    font-size: 0.9rem;
    color: var(--muted);
    margin-top: 0.55rem;
    text-align: center;
  }
</style>
