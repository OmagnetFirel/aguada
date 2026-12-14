<script lang="ts">
  import Picture from './Picture.svelte';
  import { hex } from './lib/color';
  import { ordinal, type Dict, type Lang } from './lib/i18n';
  import { renderStep, type LayerPlan } from './lib/layers';
  import type { Img, ValueStudy } from './lib/values';

  type Props = {
    t: Dict;
    lang: Lang;
    img: Img;
    study: ValueStudy;
    plan: LayerPlan;
    maskWidth: number;
    onlearn: () => void;
  };
  let { t, lang, img, study, plan, maskWidth = $bindable(), onlearn }: Props = $props();

  let step = $state(0);
  let playing = $state(false);
  const last = $derived(study.bands - 1);
  const cur = $derived(Math.min(step, last));
  const frames = $derived(Array.from({ length: study.bands }, (_, k) => renderStep(study, plan, k)));
  const masks = $derived(plan.reserves.filter((r) => r.advice === 'mask'));
  const around = $derived(plan.reserves.length - masks.length);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const title = (k: number) => (k === 0 ? t.stepReserve : `${ordinal(k, lang)} ${t.wash}`);

  $effect(() => {
    if (!playing) return;
    const id = setInterval(() => (step = step >= last ? 0 : step + 1), 1300);
    return () => clearInterval(id);
  });
</script>

<section class="work">
  <aside class="panel">
    <ol class="steps">
      {#each frames as _, k (k)}
        {@const w = plan.washes[k - 1]}
        <li class:on={cur === k}>
          <button onclick={() => ((step = k), (playing = false))}>
            <span class="n">{k}</span>
            <span class="txt">
              <strong>{title(k)}</strong>
              {#if k === 0}
                <small>{plan.reserves.length} {t.reserves} · {pct(plan.reservedShare)} {t.ofImage}</small>
              {:else}
                <small>{t.covers} {pct(w.coverage)} · {t.ends} {pct(w.finalShare)}</small>
              {/if}
            </span>
            {#if k > 0}<span class="sw" title={t.avgColor} style:background={hex(...w.color)}></span>{/if}
          </button>
        </li>
      {/each}
    </ol>
    <button class="link" onclick={onlearn}>{t.readMore} →</button>
  </aside>

  <div class="stage">
    <div class="sheet taped">
      <Picture pixels={frames[cur]} width={img.width} height={img.height} label={`${t.step} ${cur} · ${title(cur)}`} />
    </div>
    <div class="controls">
      <button class="btn ghost small" disabled={cur === 0} onclick={() => ((step = cur - 1), (playing = false))}>← {t.prev}</button>
      <button class="btn primary small" onclick={() => (playing = !playing)}>
        {#if playing}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="3" stroke-linecap="round" /></svg>
          {t.pause}
        {:else}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor" /></svg>
          {t.play}
        {/if}
      </button>
      <button class="btn ghost small" disabled={cur === last} onclick={() => ((step = cur + 1), (playing = false))}>{t.next} →</button>
    </div>
    <div class="strip">
      {#each frames as px, k (k)}
        <button class:on={cur === k} onclick={() => ((step = k), (playing = false))} aria-label={title(k)}>
          <Picture pixels={px} width={img.width} height={img.height} label={title(k)} caption={false} />
          <span>{k}</span>
        </button>
      {/each}
    </div>
  </div>

  <aside class="panel detail">
    {#if cur === 0}
      <h3>{t.stepReserve}</h3>
      <div class="kind">
        <i class="dot mask"></i>
        <div><strong>{masks.length} {t.maskAdvice}</strong><small>{t.maskSub}</small></div>
      </div>
      <div class="kind">
        <i class="dot around"></i>
        <div><strong>{around} {t.aroundAdvice}</strong><small>{t.aroundSub}</small></div>
      </div>
      <div class="field">
        <div class="row"><span>{t.maskWidth}</span><output>{maskWidth}px</output></div>
        <input type="range" min="1" max="40" bind:value={maskWidth} />
      </div>
      <p class="note">{t.heuristic}</p>
    {:else}
      {@const w = plan.washes[cur - 1]}
      <h3>{title(cur)}</h3>
      <div class="big">
        <span class="swatch" style:background={hex(...w.color)}></span>
        <div>
          <small>{t.avgColor}</small>
          <code>{hex(...w.color)}</code>
        </div>
      </div>
      <dl>
        <dt>{t.covers}</dt>
        <dd>{pct(w.coverage)}</dd>
        <dt>{t.ends}</dt>
        <dd>{pct(w.finalShare)}</dd>
      </dl>
      <div class="kind"><i class="dot wash"></i><div><strong>{t.legendWash}</strong></div></div>
      <p class="note">{t.washHint}</p>
    {/if}
  </aside>
</section>

<style>
  .work {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr) 260px;
    gap: 1.6rem;
    align-items: start;
  }
  aside {
    display: grid;
    gap: 1rem;
    position: sticky;
    top: 1rem;
  }
  .steps {
    list-style: none;
    margin: 0;
    padding: 0 0 0 0.2rem;
    display: grid;
    position: relative;
  }
  .steps::before {
    content: '';
    position: absolute;
    left: calc(0.2rem + 15px);
    top: 18px;
    bottom: 18px;
    width: 2px;
    background: repeating-linear-gradient(to bottom, var(--line) 0 4px, transparent 4px 8px);
  }
  .steps button {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.7rem;
    text-align: left;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: 10px;
    padding: 0.5rem 0.4rem 0.5rem 0;
    cursor: pointer;
    position: relative;
  }
  .steps li.on button {
    background: rgb(46 74 158 / 0.07);
  }
  .n {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--sheet);
    border: 2px solid var(--line);
    font-family: var(--serif);
    font-weight: 600;
    flex: none;
    z-index: 1;
  }
  .steps li.on .n {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--sheet);
  }
  .txt {
    display: grid;
    gap: 0.1rem;
  }
  .txt strong {
    font-family: var(--serif);
    font-weight: 600;
  }
  .txt small {
    color: var(--muted);
    font-size: 0.78rem;
  }
  .sw {
    margin-left: auto;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    flex: none;
    box-shadow: inset 0 0 0 1px rgb(30 37 51 / 0.15);
  }

  .controls {
    display: flex;
    justify-content: center;
    gap: 0.6rem;
    margin: 1.3rem 0 1rem;
  }
  .controls .btn:disabled {
    opacity: 0.35;
    cursor: default;
    transform: none;
  }
  .strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
    gap: 0.6rem;
  }
  .strip button {
    position: relative;
    padding: 4px;
    background: var(--sheet);
    border: 2px solid transparent;
    border-radius: 4px;
    cursor: pointer;
    box-shadow: 0 1px 3px rgb(60 45 20 / 0.15);
    transition: transform 0.15s;
  }
  .strip button:hover {
    transform: translateY(-2px);
  }
  .strip button.on {
    border-color: var(--ink);
  }
  .strip span {
    position: absolute;
    left: 8px;
    bottom: 8px;
    background: var(--ink);
    color: var(--sheet);
    font-size: 0.7rem;
    font-weight: 700;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    display: grid;
    place-items: center;
  }

  .kind {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
  }
  .kind div {
    display: grid;
  }
  .kind small {
    color: var(--muted);
  }
  .dot {
    width: 16px;
    height: 16px;
    border-radius: 4px;
    flex: none;
    margin-top: 2px;
  }
  .dot.mask {
    background: rgb(235 196 64);
  }
  .dot.around {
    background: rgb(120 180 220);
  }
  .dot.wash {
    background: rgb(200 120 60);
  }
  .note {
    margin: 0;
    font-size: 0.84rem;
    color: var(--muted);
    line-height: 1.5;
    border-left: 3px solid var(--ochre);
    padding-left: 0.75rem;
  }
  .big {
    display: flex;
    gap: 0.9rem;
    align-items: center;
  }
  .swatch {
    width: 64px;
    height: 64px;
    border-radius: 46% 54% 50% 50% / 52% 44% 56% 48%;
    box-shadow: inset 0 0 0 2px rgb(0 0 0 / 0.08);
    flex: none;
  }
  .big small {
    display: block;
    color: var(--muted);
    font-size: 0.78rem;
  }
  .big code {
    font-family: var(--mono);
    font-size: 0.95rem;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.3rem 1rem;
    margin: 0;
  }
  dt {
    color: var(--muted);
    font-size: 0.86rem;
  }
  dd {
    margin: 0;
    font-family: var(--serif);
    font-weight: 600;
    text-align: right;
  }

  @media (max-width: 1100px) {
    .work {
      grid-template-columns: 250px minmax(0, 1fr);
    }
    .detail {
      grid-column: 1 / -1;
      position: static;
    }
  }
  @media (max-width: 760px) {
    .work {
      grid-template-columns: 1fr;
    }
    aside {
      position: static;
    }
    .stage {
      order: -1;
    }
  }
</style>
