<script lang="ts">
  import Wash from './Wash.svelte';
  import { SOURCES, articles } from './lib/articles';
  import { dict, type Lang } from './lib/i18n';

  let { lang, open = $bindable('value') }: { lang: Lang; open?: string } = $props();
  const t = $derived(dict[lang]);
  const list = $derived(articles(lang));
  const current = $derived(list.find((a) => a.id === open) ?? list[0]);
  const cited = $derived.by(() => {
    const ids: string[] = [];
    for (const b of current.blocks) if (b.t === 'p' && b.cite) for (const c of b.cite) if (!ids.includes(c)) ids.push(c);
    return ids;
  });
  const num = (id: string) => cited.indexOf(id) + 1;
  const minutes = (a: (typeof list)[number]) => {
    const words = a.blocks
      .map((b) => ('text' in b ? b.text : b.items.join(' ')))
      .join(' ')
      .split(/\s+/).length;
    return Math.max(1, Math.round(words / 200));
  };
  const colors = ['#2e4a9e', '#b5562f', '#5b7a3a'];
</script>

<div class="learn">
  <nav>
    <p class="eyebrow">{t.articles}</p>
    {#each list as a, i (a.id)}
      <button class:on={a.id === current.id} onclick={() => (open = a.id)}>
        <span class="thumb"><Wash color={colors[i % colors.length]} seed={40 + i} opacity={0.55} /></span>
        <span class="txt">
          <strong>{a.title}</strong>
          <small>{a.summary}</small>
        </span>
      </button>
    {/each}
  </nav>

  <article class="sheet">
    <header>
      <p class="eyebrow">{minutes(current)} {t.readTime}</p>
      <h1>{current.title}</h1>
      <p class="dek">{current.summary}</p>
    </header>

    <div class="body">
      {#each current.blocks as b, i (i)}
        {#if b.t === 'h'}
          <h2>{b.text}</h2>
        {:else if b.t === 'p'}
          <p class:first={i === 0}>
            {b.text}
            {#if b.cite}
              {#each b.cite as c (c)}<sup><a href={'#src-' + c}>{num(c)}</a></sup>{/each}
            {/if}
          </p>
        {:else if b.t === 'eq'}
          <pre class="eq">{b.text}</pre>
        {:else if b.t === 'ul'}
          <ul>
            {#each b.items as it (it)}<li>{it}</li>{/each}
          </ul>
        {:else}
          <aside class="note">{b.text}</aside>
        {/if}
      {/each}
    </div>

    <footer>
      <h2>{t.sources}</h2>
      <ol class="refs">
        {#each cited as id (id)}
          {@const s = SOURCES.find((x) => x.id === id)!}
          <li id={'src-' + id}>
            {s.text}
            {#if s.url}<a href={s.url} target="_blank" rel="noopener">{new URL(s.url).host} ↗</a>{/if}
          </li>
        {/each}
      </ol>
    </footer>
  </article>
</div>

<style>
  .learn {
    display: grid;
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 2.2rem;
    align-items: start;
  }
  nav {
    display: grid;
    gap: 0.6rem;
    position: sticky;
    top: 1rem;
  }
  nav .eyebrow {
    margin: 0 0 0.2rem;
  }
  nav button {
    display: flex;
    gap: 0.8rem;
    align-items: flex-start;
    text-align: left;
    padding: 0.8rem;
    border: 1px solid var(--line);
    background: rgb(252 250 245 / 0.7);
    border-radius: 12px;
    cursor: pointer;
    font: inherit;
    color: inherit;
    transition:
      background 0.15s,
      border-color 0.15s;
  }
  nav button:hover {
    background: var(--sheet);
  }
  nav button.on {
    background: var(--sheet);
    border-color: var(--ink);
  }
  .thumb {
    width: 44px;
    flex: none;
  }
  .txt {
    display: grid;
    gap: 0.25rem;
  }
  .txt strong {
    font-family: var(--serif);
    font-weight: 600;
    line-height: 1.25;
  }
  .txt small {
    color: var(--muted);
    font-size: 0.8rem;
    line-height: 1.4;
  }

  article {
    padding: clamp(1.5rem, 5vw, 3.5rem) clamp(1.2rem, 6vw, 4.5rem);
  }
  article > header {
    max-width: 66ch;
    margin: 0 auto 2rem;
    padding-bottom: 1.6rem;
    border-bottom: 1px solid var(--line);
  }
  h1 {
    font-size: clamp(2rem, 4vw, 2.9rem);
    font-weight: 500;
    line-height: 1.08;
    margin: 0.4rem 0 0.8rem;
    font-variation-settings: 'SOFT' 100;
  }
  .dek {
    font-family: var(--serif);
    font-size: 1.2rem;
    font-style: italic;
    color: var(--muted);
    margin: 0;
    line-height: 1.5;
  }
  .body,
  article > footer {
    max-width: 66ch;
    margin: 0 auto;
    font-size: 1.05rem;
    line-height: 1.75;
    color: #2c2a27;
  }
  .body h2,
  footer h2 {
    font-size: 1.4rem;
    font-weight: 600;
    margin: 2.4rem 0 0.6rem;
  }
  .first::first-letter {
    font-family: var(--serif);
    float: left;
    font-size: 3.6rem;
    line-height: 0.9;
    padding: 0.3rem 0.5rem 0 0;
    color: var(--ultramarine);
    font-weight: 500;
  }
  .eq {
    margin: 1.4rem 0;
    padding: 1.1rem 1.3rem;
    background: #f6f1e6;
    border-left: 3px solid var(--ultramarine);
    border-radius: 0 6px 6px 0;
    font-family: var(--mono);
    font-size: 0.9rem;
    line-height: 1.7;
    overflow-x: auto;
    color: var(--ink);
  }
  ul {
    padding-left: 1.2rem;
  }
  li {
    margin: 0.45rem 0;
  }
  li::marker {
    color: var(--sienna);
  }
  .note {
    margin: 1.4rem 0;
    padding: 1rem 1.2rem;
    background: rgb(210 155 47 / 0.12);
    border-radius: 8px;
    font-size: 0.97rem;
    line-height: 1.6;
  }
  sup a {
    text-decoration: none;
    font-size: 0.7rem;
    font-weight: 700;
    margin-left: 0.15rem;
    background: rgb(46 74 158 / 0.1);
    padding: 0.05rem 0.35rem;
    border-radius: 999px;
  }
  article > footer {
    margin-top: 2.5rem;
    border-top: 1px solid var(--line);
  }
  .refs {
    font-size: 0.88rem;
    line-height: 1.55;
    color: var(--muted);
    padding-left: 1.3rem;
  }
  .refs li {
    margin: 0.6rem 0;
  }
  .refs li:target {
    color: var(--ink);
    background: rgb(210 155 47 / 0.15);
  }
  .refs a {
    margin-left: 0.35rem;
    white-space: nowrap;
  }

  @media (max-width: 860px) {
    .learn {
      grid-template-columns: 1fr;
    }
    nav {
      position: static;
    }
  }
</style>
