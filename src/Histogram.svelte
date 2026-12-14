<script lang="ts">
  // Distribution of L* in the (simplified) image, coloured by value band,
  // with the band thresholds marked.
  import { hex } from './lib/color';

  type Props = { L: Float32Array; thresholds: number[]; greys: number[]; label: string };
  let { L, thresholds, greys, label }: Props = $props();

  const BINS = 50;
  const W = 300;
  const H = 90;

  const bins = $derived.by(() => {
    const c = new Array(BINS).fill(0);
    for (let i = 0; i < L.length; i++) c[Math.min(BINS - 1, Math.max(0, Math.floor((L[i] / 100) * BINS)))]++;
    const max = Math.max(1, ...c);
    return c.map((v) => Math.sqrt(v / max)); // sqrt keeps small groups visible
  });

  function bandOf(l: number) {
    let k = 0;
    while (k < thresholds.length && l < thresholds[k]) k++;
    return k;
  }
  const x = (l: number) => (l / 100) * W;
</script>

<figure class="hist">
  <svg viewBox="0 -14 {W} {H + 30}" role="img" aria-label={label}>
    <rect x="0" y="0" width={W} height={H} fill="none" />
    {#each bins as v, i (i)}
      {@const l = ((i + 0.5) / BINS) * 100}
      {@const g = greys[bandOf(l)]}
      <rect
        x={(i / BINS) * W + 0.5}
        y={H - v * H}
        width={W / BINS - 1}
        height={v * H}
        fill={hex(g, g, g)}
        stroke="rgb(30 37 51 / 0.25)"
        stroke-width="0.5"
        rx="1"
      />
    {/each}
    <line x1="0" x2={W} y1={H + 0.5} y2={H + 0.5} stroke="rgb(30 37 51 / 0.35)" />
    {#each thresholds as t (t)}
      <line x1={x(t)} x2={x(t)} y1="-4" y2={H} stroke="var(--sienna)" stroke-dasharray="3 2" />
      <text x={x(t)} y="-6" text-anchor="middle" class="th">{t.toFixed(0)}</text>
    {/each}
    {#each [0, 25, 50, 75, 100] as tick (tick)}
      <text x={x(tick)} y={H + 13} text-anchor={tick === 0 ? 'start' : tick === 100 ? 'end' : 'middle'} class="tick">{tick}</text>
    {/each}
  </svg>
  <figcaption>{label}</figcaption>
</figure>

<style>
  .hist {
    margin: 0;
  }
  svg {
    width: 100%;
    display: block;
    overflow: visible;
  }
  .tick {
    font-size: 9px;
    fill: var(--muted);
    font-family: var(--sans);
  }
  .th {
    font-size: 9px;
    fill: var(--sienna);
    font-weight: 600;
    font-family: var(--sans);
  }
  figcaption {
    font-size: 0.78rem;
    color: var(--muted);
    margin-top: 0.2rem;
  }
</style>
