<script lang="ts">
  // A decorative watercolour blot: noise-displaced shape with a darker,
  // slightly blurred rim, like pigment drying at the edge of a puddle.
  type Props = { color: string; seed?: number; class?: string; opacity?: number };
  let { color, seed = 1, class: cls = '', opacity = 0.55 }: Props = $props();
  const id = `wash-${Math.random().toString(36).slice(2, 9)}`;
</script>

<svg class="wash {cls}" viewBox="0 0 200 200" aria-hidden="true">
  <defs>
    <filter id="{id}-f" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" {seed} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed={seed + 7} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.1" result="ga" />
      <feComposite in="d" in2="ga" operator="in" />
    </filter>
    <radialGradient id="{id}-g" cx="45%" cy="40%" r="60%">
      <stop offset="0%" stop-color={color} stop-opacity={opacity * 0.55} />
      <stop offset="78%" stop-color={color} stop-opacity={opacity * 0.8} />
      <stop offset="100%" stop-color={color} stop-opacity={opacity} />
    </radialGradient>
  </defs>
  <g filter="url(#{id}-f)">
    <ellipse cx="100" cy="100" rx="70" ry="62" fill="url(#{id}-g)" />
    <ellipse cx="100" cy="100" rx="70" ry="62" fill="none" stroke={color} stroke-opacity={opacity} stroke-width="2.2" />
  </g>
</svg>

<style>
  .wash {
    display: block;
    pointer-events: none;
    mix-blend-mode: multiply;
  }
</style>
