<script lang="ts">
  import Picture from './Picture.svelte';
  import Wash from './Wash.svelte';
  import type { Dict } from './lib/i18n';
  import type { Img } from './lib/values';

  type Props = {
    t: Dict;
    img: Img | null;
    onfile: (f: File | undefined) => void;
    onsample: () => void;
    onvalues: () => void;
  };
  let { t, img, onfile, onsample, onvalues }: Props = $props();
  let over = $state(false);
  let input: HTMLInputElement;
</script>

{#snippet dropzone(compact: boolean)}
  <label
    class="drop sheet"
    class:over
    class:compact
    ondragover={(e) => (e.preventDefault(), (over = true))}
    ondragleave={() => (over = false)}
    ondrop={(e) => (e.preventDefault(), (over = false), onfile(e.dataTransfer?.files[0]))}
  >
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 6c-6 10-11 16-11 23a11 11 0 0 0 22 0c0-7-5-13-11-23z" fill="none" stroke="currentColor" stroke-width="2" />
      <path d="M24 33v-11m-5 5 5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
    <strong>{compact ? t.changeImage : t.drop}</strong>
    {#if !compact}<span>{t.choose}</span><small>{t.dropFormats}</small>{/if}
    <input bind:this={input} type="file" accept="image/*" onchange={(e) => onfile(e.currentTarget.files?.[0])} />
  </label>
{/snippet}

{#if !img}
  <section class="hero">
    <div class="washes" aria-hidden="true">
      <Wash color="#2e4a9e" seed={3} class="w1" opacity={0.42} />
      <Wash color="#d29b2f" seed={8} class="w2" opacity={0.5} />
      <Wash color="#b5562f" seed={13} class="w3" opacity={0.38} />
    </div>
    <div class="copy">
      <p class="eyebrow">{t.heroEyebrow}</p>
      <h2>{t.heroTitle}</h2>
      <p class="lead">{t.heroLead}</p>
      <div class="actions">
        <button class="btn primary" onclick={() => input.click()}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M4 20h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
          {t.pickPhoto}
        </button>
        <button class="btn ghost" onclick={onsample}>{t.sample}</button>
      </div>
      <p class="privacy">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" /></svg>
        {t.privacy}
      </p>
    </div>
    <div class="dropwrap">{@render dropzone(false)}</div>
  </section>

  <section class="how">
    <h3>{t.howTitle}</h3>
    <ol>
      <li>
        <div class="art values" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        <span class="num">1</span>
        <h4>{t.f1Title}</h4>
        <p>{t.f1Text}</p>
      </li>
      <li>
        <div class="art layers" aria-hidden="true">
          <Wash color="#d29b2f" seed={21} opacity={0.5} />
          <Wash color="#2e4a9e" seed={22} opacity={0.42} />
          <Wash color="#1e2533" seed={23} opacity={0.4} />
        </div>
        <span class="num">2</span>
        <h4>{t.f2Title}</h4>
        <p>{t.f2Text}</p>
      </li>
      <li class="soon">
        <div class="art mix" aria-hidden="true">
          <Wash color="#2e4a9e" seed={31} opacity={0.5} />
          <Wash color="#d29b2f" seed={32} opacity={0.55} />
        </div>
        <span class="num">3</span>
        <h4>{t.f3Title} <em>{t.soon}</em></h4>
        <p>{t.f3Text}</p>
      </li>
    </ol>
  </section>
{:else}
  <section class="loaded">
    <div class="sheet taped ref">
      <Picture pixels={img.data} width={img.width} height={img.height} label={t.refTitle} />
    </div>
    <div class="side">
      <p class="eyebrow">{t.refTitle}</p>
      <p class="dims">{img.width} × {img.height} px</p>
      <button class="btn primary" onclick={onvalues}>{t.goValues} →</button>
      {@render dropzone(true)}
      <button class="link" onclick={onsample}>{t.sample}</button>
      <p class="privacy small">{t.privacy}</p>
    </div>
  </section>
{/if}

<style>
  .hero {
    position: relative;
    display: grid;
    grid-template-columns: 1.15fr 1fr;
    gap: clamp(1.5rem, 4vw, 4rem);
    align-items: center;
    padding: clamp(1.5rem, 5vw, 4rem) 0 clamp(2rem, 5vw, 4rem);
  }
  .washes {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  .washes :global(.w1) {
    position: absolute;
    width: 420px;
    right: 2%;
    top: -40px;
    transform: rotate(-12deg);
  }
  .washes :global(.w2) {
    position: absolute;
    width: 260px;
    right: 34%;
    bottom: -30px;
  }
  .washes :global(.w3) {
    position: absolute;
    width: 200px;
    left: -70px;
    top: 10px;
    transform: rotate(30deg);
  }
  .copy h2 {
    font-size: clamp(2.2rem, 5vw, 3.9rem);
    line-height: 1.02;
    font-weight: 500;
    font-variation-settings:
      'SOFT' 100,
      'WONK' 1;
    margin: 0.5rem 0 1.1rem;
  }
  .lead {
    font-size: 1.12rem;
    line-height: 1.6;
    color: #3d3a35;
    max-width: 52ch;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
    margin: 1.6rem 0 1.2rem;
  }
  .privacy {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .privacy svg {
    width: 18px;
    height: 18px;
    flex: none;
  }

  .dropwrap {
    transform: rotate(1.5deg);
  }
  .drop {
    display: grid;
    justify-items: center;
    gap: 0.35rem;
    text-align: center;
    padding: clamp(2.5rem, 6vw, 4.5rem) 1.5rem;
    cursor: pointer;
    outline: 2px dashed rgb(30 37 51 / 0.18);
    outline-offset: -14px;
    transition:
      outline-color 0.2s,
      transform 0.2s;
  }
  .drop:hover,
  .drop.over {
    outline-color: var(--accent);
  }
  .drop.over {
    transform: scale(1.02);
  }
  .drop svg {
    width: 52px;
    height: 52px;
    color: var(--accent);
    margin-bottom: 0.4rem;
  }
  .drop strong {
    font-family: var(--serif);
    font-size: 1.3rem;
    font-weight: 550;
  }
  .drop span {
    color: var(--muted);
  }
  .drop small {
    color: var(--muted);
    margin-top: 0.4rem;
    font-size: 0.78rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .drop input {
    display: none;
  }
  .drop.compact {
    padding: 1.1rem;
    grid-auto-flow: column;
    gap: 0.7rem;
    align-items: center;
    outline-offset: -8px;
  }
  .drop.compact svg {
    width: 28px;
    height: 28px;
    margin: 0;
  }
  .drop.compact strong {
    font-size: 1rem;
  }

  .how {
    margin-top: 1rem;
  }
  .how h3 {
    font-size: 1.6rem;
    font-weight: 500;
    margin: 0 0 1.2rem;
  }
  .how ol {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.2rem;
  }
  .how li {
    position: relative;
    background: var(--sheet);
    padding: 1.2rem 1.3rem 1.4rem;
    box-shadow: var(--shadow);
    border-radius: 3px;
  }
  .how li.soon {
    background: rgb(252 250 245 / 0.6);
  }
  .num {
    position: absolute;
    top: 1rem;
    right: 1.2rem;
    font-family: var(--serif);
    font-size: 2.4rem;
    font-weight: 300;
    color: rgb(30 37 51 / 0.15);
  }
  .how h4 {
    font-family: var(--serif);
    font-size: 1.2rem;
    font-weight: 600;
    margin: 0.9rem 0 0.4rem;
  }
  .how h4 em {
    font-family: var(--sans);
    font-style: normal;
    font-size: 0.68rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    background: rgb(210 155 47 / 0.18);
    color: #7a5512;
    padding: 0.15rem 0.45rem;
    border-radius: 999px;
    vertical-align: 3px;
    margin-left: 0.3rem;
  }
  .how p {
    margin: 0;
    color: var(--muted);
    line-height: 1.55;
  }
  .art {
    height: 74px;
    position: relative;
  }
  .art.values {
    display: flex;
    gap: 6px;
    align-items: end;
  }
  .art.values i {
    width: 46px;
    height: 64px;
    border-radius: 2px;
    box-shadow: inset 0 0 0 1px rgb(30 37 51 / 0.12);
  }
  .art.values i:nth-child(1) {
    background: #f8f5ee;
  }
  .art.values i:nth-child(2) {
    background: #bcb6ab;
  }
  .art.values i:nth-child(3) {
    background: #77726a;
  }
  .art.values i:nth-child(4) {
    background: #2d2c2b;
  }
  .art :global(.wash) {
    position: absolute;
    width: 90px;
    top: -10px;
  }
  .art.layers :global(.wash:nth-child(1)) {
    left: -8px;
    width: 120px;
  }
  .art.layers :global(.wash:nth-child(2)) {
    left: 30px;
    width: 86px;
  }
  .art.layers :global(.wash:nth-child(3)) {
    left: 62px;
    width: 56px;
    top: 6px;
  }
  .art.mix :global(.wash:nth-child(1)) {
    left: -6px;
  }
  .art.mix :global(.wash:nth-child(2)) {
    left: 40px;
  }

  .loaded {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 300px;
    gap: 2.5rem;
    align-items: start;
    padding-top: 1rem;
  }
  .ref {
    transform: rotate(-0.6deg);
  }
  .side {
    display: grid;
    gap: 1rem;
    justify-items: start;
  }
  .side .drop {
    width: 100%;
  }
  .dims {
    font-family: var(--serif);
    font-size: 1.4rem;
    margin: -0.6rem 0 0;
  }

  @media (max-width: 860px) {
    .hero,
    .loaded {
      grid-template-columns: 1fr;
    }
    .how ol {
      grid-template-columns: 1fr;
    }
    .dropwrap {
      transform: none;
    }
    .washes :global(.w1) {
      width: 260px;
    }
  }
</style>
