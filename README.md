# Portfólio de Lucas Rikelmi

Cada projeto é um papel que se abre com a rolagem: um mapa dobrado, um contrato, um formulário, uma carta lacrada.

**No ar:** https://lucasrikelmi.dev

Este repositório é a fonte. Cada push na `main` atualiza o endereço de teste, https://lucasrikelmi.github.io/portfolio/. Para levar ao domínio, rode `./atualiza-portfolio.sh` no repositório [lucasrikelmi.dev](https://github.com/LucasRikelmi/lucasrikelmi.dev) e envie.

HTML, CSS e JavaScript puros, sem framework e sem etapa de build. Os desenhos são feitos em Canvas 2D, em vetor, e as fontes ficam no próprio repositório.

## Rodar

```bash
python3 -m http.server 8000
```

Abra http://localhost:8000. Precisa de um servidor porque os módulos de JavaScript não carregam por `file://`.

## Testes

```bash
npm install
npx playwright install chromium
npm test
```

Os testes percorrem todas as cenas nos três temas, em tamanho de celular e de computador, e conferem links, arquivos, envio do postal, a versão sem movimento e a versão sem JavaScript. Rodam a cada push no GitHub Actions.

## Como funciona

A posição da rolagem vira um número, e `pintar()` desenha aquele instante. Não há animação guardada: rolar para trás desfaz o que rolar para a frente fez.

| Pasta | O que tem |
|---|---|
| `js/cenas/` | Um arquivo por projeto, mais `roteiro.js`, com a ordem e a duração das cenas |
| `js/nucleo/` | Contas, cores, estado do palco e peças de desenho que as cenas compartilham |
| `js/interface/` | Rolagem, menu, temas, ponteiro e janelas |
| `js/contato/` | Postal, busca de cidade e envio |
| `js/curriculo/` | Varal de experiências e folha do currículo |
| `js/stack/` | Faixas de ferramentas |
| `js/dados/` | Textos de "Por dentro" e a geometria compactada dos mapas |

Quem prefere menos movimento no sistema recebe um quadro parado de cada cena.

Para mudar um texto dos projetos, edite `index.html`. Para trocar o currículo, substitua os PDFs em `curriculo/` e as imagens `imagens/curriculo-*.webp`. A imagem que aparece ao compartilhar o link é gerada por `npm run compartilhar`, com o servidor ligado. As faixas do marca-texto são medidas à mão em `js/curriculo/leitor.js`.

## Créditos

- Mapas e contagens: IBGE, CNEFE e Censo 2022. As ruas de Goiânia foram traçadas a partir dos endereços do índice do [Candeia](https://github.com/LucasRikelmi/candeia).
- Fontes: Archivo e Reenie Beanie, licença OFL.
- Símbolos de tecnologias: Simple Icons (CC0) e Devicon (MIT). As marcas pertencem aos seus donos.
- Pessoas e empresas nos desenhos são fictícias.

Código sob licença MIT.
