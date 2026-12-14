<script lang="ts">
  import Home from './Home.svelte';
  import LayersView from './LayersView.svelte';
  import Learn from './Learn.svelte';
  import ValuesView from './ValuesView.svelte';
  import { greyForLightness } from './lib/color';
  import { dict, initialLang, type Lang } from './lib/i18n';
  import { defaultPlanOptions, planLayers } from './lib/layers';
  import { drawSample, loadImage } from './lib/sample';
  import { bandLightness, blur, keepWhites, lightnessMap, renderBands, valueStudy, type Img } from './lib/values';

  type Tab = 'ref' | 'values' | 'layers' | 'learn';

  let lang: Lang = $state(initialLang());
  const t = $derived(dict[lang]);
  let tab: Tab = $state('ref');
  let article = $state('value');

  let img = $state.raw<Img | null>(null);
  let bands = $state(3);
  let simplify = $state(2);
  let grid = $state(0);
  let maskWidth = $state(0);

  $effect(() => {
    localStorage.setItem('aguada.lang', lang);
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  });

  const L = $derived(img ? lightnessMap(img) : null);
  const smooth = $derived(img && L ? blur(L, img.width, img.height, Math.round((simplify * Math.min(img.width, img.height)) / 400)) : null);
  const study = $derived(smooth && L ? keepWhites(valueStudy(smooth, bands), L) : null);
  const studyPx = $derived(study ? renderBands(study) : null);
  const plan = $derived(img && study ? planLayers(img, study, { ...defaultPlanOptions(img.width, img.height), maskWidth }) : null);
  const greys = $derived(bandLightness(bands).map(greyForLightness));

  function setImage(data: ImageData) {
    img = { data: data.data, width: data.width, height: data.height };
    maskWidth = Math.round(defaultPlanOptions(data.width, data.height).maskWidth);
    tab = 'values';
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function pick(file: File | undefined) {
    if (file && file.type.startsWith('image/')) setImage(await loadImage(file));
  }

  function learn(id: string) {
    article = id;
    tab = 'learn';
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  const tabs: { id: Tab; icon: string }[] = [
    { id: 'ref', icon: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4' },
    { id: 'values', icon: 'M4 5h4v14H4zM10 5h4v14h-4zM16 5h4v14h-4z' },
    { id: 'layers', icon: 'M12 4 3 9l9 5 9-5zM3 14l9 5 9-5' },
    { id: 'learn', icon: 'M4 5h6a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4zM20 5h-6a3 3 0 0 0-3 3v11a2 2 0 0 1 2-2h7z' },
  ];
  const tabLabel = (id: Tab) => ({ ref: t.tabRef, values: t.tabValues, layers: t.tabLayers, learn: t.tabLearn })[id];
</script>

<header>
  <button class="brand" onclick={() => (tab = 'ref')}>
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3C14 13 8 19 8 26a12 12 0 0 0 24 0c0-7-6-13-12-23z" fill="var(--ultramarine)" opacity="0.88" />
      <path d="M14 27a6 6 0 0 0 5 6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
    </svg>
    <span class="word">Aguada</span>
  </button>

  <nav class="tabs" aria-label="Seções">
    {#each tabs as tb (tb.id)}
      <button class:on={tab === tb.id} onclick={() => (tab = tb.id)} aria-current={tab === tb.id ? 'page' : undefined}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={tb.icon} /></svg>
        <span>{tabLabel(tb.id)}</span>
      </button>
    {/each}
  </nav>

  <div class="segmented lang" role="group" aria-label="Idioma / Language">
    <button class:on={lang === 'pt'} onclick={() => (lang = 'pt')}>PT</button>
    <button class:on={lang === 'en'} onclick={() => (lang = 'en')}>EN</button>
  </div>
</header>

<main>
  {#key tab}
    <div class="view">
      {#if tab === 'ref'}
        <Home {t} {img} onfile={pick} onsample={() => setImage(drawSample())} onvalues={() => (tab = 'values')} />
      {:else if tab === 'learn'}
        <Learn {lang} bind:open={article} />
      {:else if !img || !L || !smooth || !study || !studyPx || !plan}
        <div class="empty">
          <p>{t.noImage}</p>
          <button class="btn primary" onclick={() => (tab = 'ref')}>{t.toRef}</button>
        </div>
      {:else if tab === 'values'}
        <ValuesView {t} {img} {L} {smooth} {study} {studyPx} {greys} bind:bands bind:simplify bind:grid onlearn={() => learn('value')} />
      {:else}
        <LayersView {t} {lang} {img} {study} {plan} bind:maskWidth onlearn={() => learn('layers')} />
      {/if}
    </div>
  {/key}
</main>

<footer>
  <span>{t.footer}</span>
  <a href="https://github.com/OmagnetFirel/aguada" target="_blank" rel="noopener">GitHub</a>
</footer>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.4rem 0 1.6rem;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    border: 0;
    background: none;
    cursor: pointer;
    color: var(--ink);
    padding: 0;
  }
  .brand svg {
    width: 34px;
    height: 34px;
  }
  .word {
    font-family: var(--serif);
    font-size: 1.65rem;
    font-weight: 600;
    font-style: italic;
    font-variation-settings:
      'SOFT' 100,
      'WONK' 1;
    letter-spacing: -0.02em;
  }
  .tabs {
    display: flex;
    gap: 0.2rem;
    background: rgb(252 250 245 / 0.75);
    border: 1px solid var(--line);
    border-radius: 999px;
    padding: 4px;
    box-shadow: var(--shadow);
  }
  .tabs button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    border: 0;
    background: transparent;
    font: inherit;
    font-size: 0.92rem;
    padding: 0.5rem 0.95rem;
    border-radius: 999px;
    cursor: pointer;
    color: var(--muted);
    transition:
      background 0.15s,
      color 0.15s;
  }
  .tabs button:hover {
    color: var(--ink);
  }
  .tabs button.on {
    background: var(--ink);
    color: var(--sheet);
  }
  .tabs svg {
    width: 17px;
    height: 17px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .lang {
    width: 96px;
  }
  @media (max-width: 760px) {
    .lang {
      margin-left: auto;
    }
  }
  .view {
    animation: rise 0.35s ease-out;
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  footer {
    margin-top: 4rem;
    padding-top: 1.2rem;
    border-top: 1px solid var(--line);
    display: flex;
    justify-content: space-between;
    font-size: 0.85rem;
    color: var(--muted);
  }

  @media (max-width: 760px) {
    header {
      flex-wrap: wrap;
    }
    .tabs {
      order: 3;
      width: 100%;
      justify-content: space-between;
    }
    .tabs button {
      flex: 1;
      flex-direction: column;
      gap: 0.15rem;
      font-size: 0.72rem;
      padding: 0.45rem 0.2rem;
      border-radius: 14px;
    }
    .tabs {
      border-radius: 18px;
    }
  }
</style>
