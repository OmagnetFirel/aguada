import type { Lang } from './i18n';

// Technical articles. Every claim that is not plain painting practice points
// to a source in SOURCES; only sources that were opened and checked are listed.

export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string; cite?: string[] }
  | { t: 'eq'; text: string }
  | { t: 'ul'; items: string[] }
  | { t: 'note'; text: string };

export type Article = { id: string; title: string; summary: string; blocks: Block[] };

export type Source = { id: string; text: string; url?: string };

export const SOURCES: Source[] = [
  {
    id: 'iec',
    text: 'IEC 61966-2-1:1999. Multimedia systems and equipment – Colour measurement and management – Part 2-1: Default RGB colour space – sRGB.',
    url: 'https://webstore.iec.ch/en/publication/6169',
  },
  {
    id: 'css4',
    text: 'W3C. CSS Color Module Level 4, §10.2 “sRGB” (sample conversion code). Candidate Recommendation Draft.',
    url: 'https://www.w3.org/TR/css-color-4/#predefined-sRGB',
  },
  {
    id: 'wcag',
    text: 'W3C. Web Content Accessibility Guidelines (WCAG) 2.1, definition of “relative luminance”.',
    url: 'https://www.w3.org/TR/WCAG21/#dfn-relative-luminance',
  },
  {
    id: 'cie15',
    text: 'CIE 015:2018. Colorimetry, 4th edition. DOI 10.25039/TR.015.2018.',
    url: 'https://cie.co.at/publications/colorimetry-4th-edition',
  },
  {
    id: 'iso11664',
    text: 'ISO/CIE 11664-4:2019. Colorimetry – Part 4: CIE 1976 L*a*b* colour space.',
    url: 'https://www.iso.org/standard/74166.html',
  },
  {
    id: 'km',
    text: 'P. Kubelka, F. Munk. Ein Beitrag zur Optik der Farbanstriche. Zeitschrift für technische Physik 12, 593–601 (1931).',
  },
  {
    id: 'curtis',
    text: 'C. J. Curtis, S. E. Anderson, J. E. Seims, K. W. Fleischer, D. H. Salesin. Computer-Generated Watercolor. Proc. SIGGRAPH 97, 421–430 (1997). See §5 “Rendering the pigmented layers”.',
    url: 'https://grail.cs.washington.edu/projects/watercolor/',
  },
];

const valuePt: Article = {
  id: 'value',
  title: 'Valor: enxergar a pintura em cinza',
  summary: 'Por que a média dos canais RGB engana, e como a luminosidade CIE L* é calculada a partir de uma foto.',
  blocks: [
    { t: 'p', text: 'Na pintura, “valor” é o quanto uma área é clara ou escura, independente do matiz. Um estudo de valores reduz a cena a poucos tons de cinza para que dê para planejar a pintura antes de pensar em cor. Na aquarela transparente isso pesa mais, porque o branco vem do papel: o que precisa ficar claro tem de ser planejado desde o começo.' },
    { t: 'h', text: '1. Os números de uma foto não são luz' },
    { t: 'p', text: 'Um pixel guarda valores de 0 a 255 no espaço sRGB. Esses números passam por uma curva de codificação (a “gama”) e não são proporcionais à quantidade de luz. Antes de qualquer conta de luz é preciso decodificar cada canal para luz linear, com a função definida pela norma sRGB:', cite: ['iec', 'css4'] },
    { t: 'eq', text: 'c = v / 255\nC_lin = c / 12,92                       se c ≤ 0,04045\nC_lin = ((c + 0,055) / 1,055)^2,4       caso contrário' },
    { t: 'p', text: 'Exemplo: o cinza 128, “metade” da escala, corresponde a só cerca de 21,6% da luz do branco.' },
    { t: 'h', text: '2. Nem toda cor pesa igual: a luminância' },
    { t: 'p', text: 'O olho é bem mais sensível ao verde do que ao azul. A luminância relativa Y combina os três canais lineares com pesos que vêm das primárias do sRGB (as mesmas da recomendação ITU-R BT.709) e do branco D65:', cite: ['iec', 'wcag'] },
    { t: 'eq', text: 'Y = 0,2126·R_lin + 0,7152·G_lin + 0,0722·B_lin' },
    { t: 'p', text: 'Por isso um amarelo puro e um azul puro, que têm a mesma “média” de canais, ficam em pontas opostas de um estudo de valores.' },
    { t: 'h', text: '3. De luz para claridade percebida: CIE L*' },
    { t: 'p', text: 'A sensação de claro e escuro não cresce na mesma proporção da luz: dobrar a luz não parece “duas vezes mais claro”. A CIE definiu em 1976 a luminosidade L*, que vai de 0 (preto) a 100 (branco de referência) e foi construída para que passos iguais de L* pareçam aproximadamente iguais:', cite: ['cie15', 'iso11664'] },
    { t: 'eq', text: 'L* = 116 · f(Y / Yn) − 16\nf(t) = t^(1/3)                        se t > (6/29)³\nf(t) = t / (3·(6/29)²) + 4/29         caso contrário' },
    { t: 'p', text: 'O trecho linear perto do preto evita que a raiz cúbica exagere diferenças em tons muito escuros. Um cinza que reflete 18% da luz fica perto de L* 50, o meio da escala.' },
    { t: 'h', text: '4. O que o Aguada faz com isso' },
    { t: 'ul', items: [
      'Converte cada pixel: sRGB → luz linear → Y → L*.',
      '“Simplificar formas” aplica um desfoque no mapa de L* antes de separar as faixas, para juntar detalhes pequenos em massas maiores, como num estudo a lápis. Brilhos finos que já eram claros na foto original voltam para a faixa do papel depois do desfoque, porque são justamente os brancos que precisam ser reservados.',
      'Pega o L* mais claro e o mais escuro da imagem (percentis 98 e 2, para ignorar poucos pixels extremos) e divide esse intervalo em faixas de mesma largura em L*.',
      'Mostra cada faixa como um cinza de L* fixo, do branco do papel a um escuro profundo, para que o estudo fique legível mesmo se a foto for pouco contrastada.',
    ] },
    { t: 'h', text: 'Limites' },
    { t: 'note', text: 'L* aqui é relativo ao branco da própria foto, não uma medição. Exposição, balanço de branco e o processamento do celular mudam os valores. Use o estudo para comparar áreas entre si, não como número absoluto.' },
  ],
};

const valueEn: Article = {
  id: 'value',
  title: 'Value: seeing the painting in grey',
  summary: 'Why averaging RGB channels misleads, and how CIE lightness L* is computed from a photo.',
  blocks: [
    { t: 'p', text: 'In painting, “value” is how light or dark an area is, regardless of hue. A value study reduces the scene to a few greys so the painting can be planned before colour comes in. It matters even more in transparent watercolour, because the white comes from the paper: whatever must stay light has to be planned from the start.' },
    { t: 'h', text: '1. A photo’s numbers are not light' },
    { t: 'p', text: 'A pixel stores values from 0 to 255 in the sRGB space. They go through an encoding curve (the “gamma”) and are not proportional to the amount of light. Before any light arithmetic each channel must be decoded to linear light with the function defined by the sRGB standard:', cite: ['iec', 'css4'] },
    { t: 'eq', text: 'c = v / 255\nC_lin = c / 12.92                       if c ≤ 0.04045\nC_lin = ((c + 0.055) / 1.055)^2.4       otherwise' },
    { t: 'p', text: 'For example, grey 128, “half” of the scale, carries only about 21.6% of the light of white.' },
    { t: 'h', text: '2. Not every colour weighs the same: luminance' },
    { t: 'p', text: 'The eye is far more sensitive to green than to blue. Relative luminance Y combines the three linear channels with weights that follow from the sRGB primaries (the same as ITU-R BT.709) and the D65 white:', cite: ['iec', 'wcag'] },
    { t: 'eq', text: 'Y = 0.2126·R_lin + 0.7152·G_lin + 0.0722·B_lin' },
    { t: 'p', text: 'That is why a pure yellow and a pure blue, with the same channel “average”, land at opposite ends of a value study.' },
    { t: 'h', text: '3. From light to perceived lightness: CIE L*' },
    { t: 'p', text: 'Perceived lightness does not grow in proportion to light: doubling the light does not look “twice as light”. In 1976 the CIE defined lightness L*, from 0 (black) to 100 (reference white), built so that equal steps of L* look roughly equal:', cite: ['cie15', 'iso11664'] },
    { t: 'eq', text: 'L* = 116 · f(Y / Yn) − 16\nf(t) = t^(1/3)                        if t > (6/29)³\nf(t) = t / (3·(6/29)²) + 4/29         otherwise' },
    { t: 'p', text: 'The linear segment near black keeps the cube root from exaggerating differences between very dark tones. A grey reflecting 18% of the light sits near L* 50, the middle of the scale.' },
    { t: 'h', text: '4. What Aguada does with it' },
    { t: 'ul', items: [
      'Converts each pixel: sRGB → linear light → Y → L*.',
      '“Simplify shapes” blurs the L* map before splitting it into bands, merging small detail into larger masses, as in a pencil study. Thin highlights that were already light in the original photo go back to the paper band after blurring, because they are exactly the whites that must be reserved.',
      'Takes the image’s lightest and darkest L* (98th and 2nd percentiles, so a few extreme pixels are ignored) and splits that range into bands of equal L* width.',
      'Shows each band as a grey of fixed L*, from paper white to a deep dark, so the study stays readable even when the photo has little contrast.',
    ] },
    { t: 'h', text: 'Limits' },
    { t: 'note', text: 'L* here is relative to the photo’s own white; it is not a measurement. Exposure, white balance and phone processing all shift the values. Use the study to compare areas with each other, not as an absolute number.' },
  ],
};

const layersPt: Article = {
  id: 'layers',
  title: 'Camadas: por que do claro para o escuro',
  summary: 'O modelo de Kubelka-Munk explica por que cada velatura só escurece e por que o branco precisa ser reservado.',
  blocks: [
    { t: 'p', text: 'A aquarela transparente é pintada em camadas finas. Cada camada deixa passar parte da luz, que bate no papel e volta através dela. Para entender o que acontece quando uma camada vai por cima de outra, o modelo mais usado é o de Kubelka e Munk (1931), que descreve uma camada de tinta por dois números por comprimento de onda: K, quanto ela absorve, e S, quanto ela espalha a luz.', cite: ['km'] },
    { t: 'h', text: '1. Uma camada: refletância e transmitância' },
    { t: 'p', text: 'Curtis et al. (1997) usaram esse modelo para simular aquarela no computador. Para uma camada de espessura x, com a = 1 + K/S e b = √(a² − 1), a fração de luz refletida (R) e transmitida (T) é:', cite: ['curtis', 'km'] },
    { t: 'eq', text: 'c = a·sinh(b·S·x) + b·cosh(b·S·x)\nR = sinh(b·S·x) / c\nT = b / c' },
    { t: 'h', text: '2. Duas camadas: a velatura' },
    { t: 'p', text: 'Quando uma camada (R₁, T₁) fica por cima de outra superfície (R₂, T₂), a luz vai e volta entre elas. Somando todas as reflexões, o resultado é:', cite: ['curtis', 'km'] },
    { t: 'eq', text: 'R = R₁ + T₁²·R₂ / (1 − R₁·R₂)\nT = T₁·T₂ / (1 − R₁·R₂)' },
    { t: 'p', text: 'Numa tinta bem transparente o espalhamento é pequeno, então R₁ fica perto de zero e a fórmula vira R ≈ T₁²·R₂. Como T₁ é menor que 1, o resultado é sempre mais escuro que a superfície de baixo. Cada aguada nova escurece; nenhuma clareia.' },
    { t: 'h', text: '3. Consequências para o plano' },
    { t: 'ul', items: [
      'A área mais clara da pintura é o próprio papel. Por isso o primeiro passo é decidir o que fica sem tinta.',
      'Formas brancas largas podem ser contornadas com o pincel. Formas finas e recortadas (brilhos na água, fios, reflexos) são difíceis de contornar, e é aí que entra a máscara líquida.',
      'Cada aguada seguinte cobre tudo que vai terminar naquele valor ou mais escuro. As áreas ficam aninhadas: a 2ª aguada fica dentro da 1ª, a 3ª dentro da 2ª.',
      'Os escuros mais fortes vêm por último, quando o resto já está resolvido.',
    ] },
    { t: 'h', text: '4. O que o Aguada calcula' },
    { t: 'p', text: 'Com as faixas do estudo de valores, a faixa 0 vira reserva de branco e a aguada k cobre todos os pixels da faixa k ou mais escura. As formas brancas são separadas em regiões conectadas. Para cada uma, o app estima a largura média como 2 × área ÷ perímetro (exato para uma tira longa) e sugere máscara líquida quando ela fica abaixo do limite que você escolhe. Essa sugestão é uma regra de bolso do app, não algo tirado dos artigos.' },
    { t: 'h', text: 'Limites' },
    { t: 'note', text: 'O modelo básico de Kubelka-Munk supõe camadas uniformes e ignora a reflexão na superfície da tinta, a granulação e a forma como a água carrega o pigmento para as bordas. Curtis et al. tratam esses efeitos com simulação de fluido à parte. O plano daqui é uma ordem de trabalho, não uma previsão exata do resultado.' },
  ],
};

const layersEn: Article = {
  id: 'layers',
  title: 'Layers: why light to dark',
  summary: 'The Kubelka-Munk model explains why each glaze can only darken and why white has to be reserved.',
  blocks: [
    { t: 'p', text: 'Transparent watercolour is painted in thin layers. Each layer lets part of the light through; it reaches the paper and comes back through the layer. To understand what happens when one layer goes over another, the standard model is Kubelka and Munk’s (1931), which describes a paint layer with two numbers per wavelength: K, how much it absorbs, and S, how much it scatters.', cite: ['km'] },
    { t: 'h', text: '1. One layer: reflectance and transmittance' },
    { t: 'p', text: 'Curtis et al. (1997) used this model to simulate watercolour on a computer. For a layer of thickness x, with a = 1 + K/S and b = √(a² − 1), the reflected (R) and transmitted (T) fractions of light are:', cite: ['curtis', 'km'] },
    { t: 'eq', text: 'c = a·sinh(b·S·x) + b·cosh(b·S·x)\nR = sinh(b·S·x) / c\nT = b / c' },
    { t: 'h', text: '2. Two layers: glazing' },
    { t: 'p', text: 'When a layer (R₁, T₁) sits on top of another surface (R₂, T₂), light bounces between them. Summing all the reflections gives:', cite: ['curtis', 'km'] },
    { t: 'eq', text: 'R = R₁ + T₁²·R₂ / (1 − R₁·R₂)\nT = T₁·T₂ / (1 − R₁·R₂)' },
    { t: 'p', text: 'In a very transparent paint scattering is small, so R₁ is close to zero and the formula becomes R ≈ T₁²·R₂. Since T₁ is below 1, the result is always darker than the surface underneath. Every new wash darkens; none lightens.' },
    { t: 'h', text: '3. What it means for the plan' },
    { t: 'ul', items: [
      'The lightest area of the painting is the paper itself, so the first step is deciding what stays unpainted.',
      'Wide white shapes can be painted around. Thin, intricate ones (sparkles on water, wires, highlights) are hard to paint around, which is where masking fluid comes in.',
      'Each following wash covers everything that ends at that value or darker. The areas nest: the 2nd wash sits inside the 1st, the 3rd inside the 2nd.',
      'The strongest darks come last, once everything else is settled.',
    ] },
    { t: 'h', text: '4. What Aguada computes' },
    { t: 'p', text: 'From the value-study bands, band 0 becomes reserved white and wash k covers every pixel in band k or darker. White shapes are split into connected regions. For each, the app estimates mean width as 2 × area ÷ perimeter (exact for a long strip) and suggests masking fluid when it falls below the limit you choose. That suggestion is the app’s rule of thumb, not something taken from the papers.' },
    { t: 'h', text: 'Limits' },
    { t: 'note', text: 'The basic Kubelka-Munk model assumes uniform layers and ignores reflection at the paint surface, granulation and the way water carries pigment to the edges. Curtis et al. handle those effects with a separate fluid simulation. The plan here is an order of work, not an exact prediction of the result.' },
  ],
};

export function articles(lang: Lang): Article[] {
  return lang === 'pt' ? [valuePt, layersPt] : [valueEn, layersEn];
}
