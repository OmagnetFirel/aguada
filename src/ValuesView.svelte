<script lang="ts">
  import Compare from './Compare.svelte';
  import Histogram from './Histogram.svelte';
  import Picture from './Picture.svelte';
  import { hex } from './lib/color';
  import type { Dict } from './lib/i18n';
  import { downloadPng } from './lib/paint';
  import type { Img, ValueStudy } from './lib/values';

  type Props = {
    t: Dict;
    img: Img;
    L: Float32Array;
    smooth: Float32Array;
    study: ValueStudy;
    studyPx: Uint8ClampedArray;
    greys: number[];
    bands: number;
    simplify: number;
    grid: number;
    onlearn: () => void;
  };
  let {
    t,
    img,
    L,
    smooth,
    study,
    studyPx,
    greys,
    bands = $bindable(),
    simplify = $bindable(),
    grid = $bindable(),
    onlearn,
  }: Props = $props();

  let view: 'wipe' | 'side' | 'study' = $state('wipe');
  let point: number | null = $state(null);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const setPoint = (i: number | null) => (point = i);
</script>

<section class="work">
  <aside class="panel controls">
    <div class="field">
      <div class="row"><span>{t.bands}</span><output>{bands}</output></div>
      <input type="range" min="2" max="5" bind:value={bands} />
      <small>{t.bandsHint}</small>
    </div>
    <div class="field">
      <div class="row"><span>{t.simplify}</span><output>{simplify}</output></div>
      <input type="range" min="0" max="8" bind:value={simplify} />
      <small>{t.simplifyHint}</small>
    </div>
    <div class="field">
      <span>{t.grid}</span>
      <div class="segmented">
        {#each [0, 3, 4, 6] as g (g)}
          <button class:on={grid === g} onclick={() => (grid = g)}>{g === 0 ? t.gridNone : `${g}×${g}`}</button>
        {/each}
      </div>
    </div>
    <div class="field">
      <span>{t.view}</span>
      <div class="segmented">
        <button class:on={view === 'wipe'} onclick={() => (view = 'wipe')}>{t.viewWipe}</button>
        <button class:on={view === 'side'} onclick={() => (view = 'side')}>{t.viewSide}</button>
        <button class:on={view === 'study'} onclick={() => (view = 'study')}>{t.viewStudy}</button>
      </div>
    </div>
  </aside>

  <div class="stage">
    <div class="sheet taped canvas" class:two={view === 'side'}>
      {#if view === 'wipe'}
        <Compare
          before={img.data}
          after={studyPx}
          width={img.width}
          height={img.height}
          {grid}
          beforeLabel={t.original}
          afterLabel={t.study}
          onpoint={setPoint}
        />
      {:else if view === 'side'}
        <Picture pixels={img.data} width={img.width} height={img.height} {grid} label={t.original} onpoint={setPoint} />
        <Picture pixels={studyPx} width={img.width} height={img.height} {grid} label={t.study} onpoint={setPoint} />
      {:else}
        <Picture pixels={studyPx} width={img.width} height={img.height} {grid} label={t.study} onpoint={setPoint} />
      {/if}
    </div>
    <div class="below">
      <p class="readout">
        {#if point !== null}
          <i style:background={hex(img.data[point * 4], img.data[point * 4 + 1], img.data[point * 4 + 2])}></i>
          {t.pointL} <strong>{L[point].toFixed(1)}</strong> · {t.band} <strong>{study.band[point] + 1}</strong>
        {:else}
          {t.hover}
        {/if}
      </p>
      <button class="btn ghost small" onclick={() => downloadPng(studyPx, img.width, img.height, 'aguada-valores.png')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v12m-5-5 5 5 5-5M4 20h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        {t.download}
      </button>
    </div>
  </div>

  <aside class="panel info">
    <h3>{t.bands}</h3>
    <ul class="chips">
      {#each study.share as share, k (k)}
        <li>
          <span class="chip" style:background={hex(greys[k], greys[k], greys[k])}></span>
          <span class="name">
            {t.band}
            {k + 1}
            {#if k === 0}<small>{t.lightest}</small>{:else if k === bands - 1}<small>{t.darkest}</small>{/if}
          </span>
          <span class="bar"><span style:width={pct(share)}></span></span>
          <span class="pct">{pct(share)}</span>
        </li>
      {/each}
    </ul>
    <Histogram L={smooth} thresholds={study.thresholds} {greys} label={t.histogram} />
    <button class="link" onclick={onlearn}>{t.readMore} →</button>
  </aside>
</section>

<style>
  .work {
    display: grid;
    grid-template-columns: 268px minmax(0, 1fr) 270px;
    gap: 1.6rem;
    align-items: start;
  }
  .controls,
  .info {
    display: grid;
    gap: 1.3rem;
    position: sticky;
    top: 1rem;
  }
  .canvas.two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
  .below {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-top: 1.2rem;
    flex-wrap: wrap;
  }
  .readout {
    margin: 0;
    font-size: 0.9rem;
    color: var(--muted);
    display: flex;
    align-items: center;
    gap: 0.45rem;
    min-height: 1.6em;
  }
  .readout i {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgb(30 37 51 / 0.2);
  }
  .readout strong {
    color: var(--ink);
    font-family: var(--serif);
    font-size: 1.05rem;
  }
  .chips {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.55rem;
  }
  .chips li {
    display: grid;
    grid-template-columns: 30px 1fr 44px 34px;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.86rem;
  }
  .chip {
    width: 30px;
    height: 30px;
    border-radius: 3px;
    box-shadow:
      inset 0 0 0 1px rgb(30 37 51 / 0.15),
      0 1px 2px rgb(0 0 0 / 0.08);
  }
  .name small {
    display: block;
    color: var(--muted);
    font-size: 0.74rem;
  }
  .bar {
    height: 5px;
    background: rgb(30 37 51 / 0.08);
    border-radius: 999px;
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--ink);
    opacity: 0.55;
  }
  .pct {
    text-align: right;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }

  @media (max-width: 1100px) {
    .work {
      grid-template-columns: 268px minmax(0, 1fr);
    }
    .info {
      grid-column: 1 / -1;
      position: static;
    }
  }
  @media (max-width: 760px) {
    .work {
      grid-template-columns: 1fr;
    }
    .controls {
      position: static;
    }
    .stage {
      order: -1;
    }
    .canvas.two {
      grid-template-columns: 1fr;
    }
  }
</style>
