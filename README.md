# Aguada

Estudo de valores e plano de camadas para aquarela, rodando no navegador. A imagem não sai do seu computador.

- **Valores:** converte a foto para luminosidade CIE L\* e separa em 2 a 5 faixas, com grade opcional e leitura do L\* de cada ponto.
- **Camadas:** plano do claro para o escuro. Primeiro os brancos a reservar, separando os finos (máscara líquida) dos largos (contornar com o pincel). Depois cada aguada, com a área que ela cobre.
- **Aprender:** artigos sobre o porquê de cada cálculo, com fontes (IEC 61966-2-1, CIE 015:2018, ISO/CIE 11664-4, Kubelka & Munk 1931, Curtis et al. 1997).

Próxima etapa: cadastro das suas tintas a partir de uma cartela (amostra sobre branco e sobre faixa preta) e sugestão de misturas com Kubelka-Munk.

## Desenvolvimento

```sh
pnpm install
pnpm dev
pnpm test
pnpm check
pnpm build
```

Svelte 5, TypeScript e Vite. Licença MIT.
