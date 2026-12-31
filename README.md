# lucasrikelmi.dev

Portfólio de **Lucas Rikelmi**, publicado em [lucasrikelmi.dev](https://lucasrikelmi.dev).
Site estático (HTML, CSS e JS puros), sem build e sem dependências de CDN: fontes e bibliotecas são servidas pelo próprio site.

O projeto principal apresentado aqui, o **Candeia** (geocodificação de endereços brasileiros a partir do CNEFE 2022), vive no próprio repositório: [github.com/LucasRikelmi/candeia](https://github.com/LucasRikelmi/candeia), pacote [`candeia` no npm](https://www.npmjs.com/package/candeia), [demo](https://candeia.lucasrikelmi.dev/exemplo/) e [índice de dados](https://dados.lucasrikelmi.dev). O `demo/nexo/js/geo_core.js` deste repositório é a versão original do motor, mantida só para o playground da versão antiga.

## Conteúdo

| Caminho | O que é |
|---|---|
| `index.html`, `404.html`, `css/`, `js/`, `fontes/`, `imagens/`, `curriculo/` | O portfólio. Cada projeto é um papel que se abre com a rolagem. |
| `testes/`, `ferramentas/` | Testes do portfólio em Playwright e o gerador da imagem de compartilhamento. |
| `old/` | A versão anterior do portfólio, em [lucasrikelmi.dev/old](https://lucasrikelmi.dev/old/). Fica fora dos buscadores. |
| `demo/nexo/` | **NEXO**: demo navegável de um sistema de gestão de operações de campo (100% no navegador, dados cifrados, PDFs, mapas KML). Dados fictícios. |
| `demo/locadora/` | Primeira versão das telas da **Locadora**, com a API simulada no navegador e o teste de concorrência. A versão atual tem [repositório próprio](https://github.com/LucasRikelmi/locadora) e está em [locadora.lucasrikelmi.dev](https://locadora.lucasrikelmi.dev). |
| `lab/cnefe/` | **Brasil aceso**: mapa interativo do CNEFE 2022 nos 5.570 municípios. Os CSV de `dados/` são a base agregada (fonte: IBGE). |
| `codigo/locadora-api/` | Primeira versão da API (Java 17, Spring Boot 3, JPA, PostgreSQL, testes com JUnit 5 + H2). |
| `lab/cpu/` | Redireciona para o **Simulador RV32**, que tem [repositório próprio](https://github.com/LucasRikelmi/simulador-rv32). `js/core/` é uma cópia compilada do núcleo, usada pela versão antiga, em `old/`: não edite aqui, gere lá com `npm run build:core`. |

## Como o portfólio funciona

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

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. As demos usam módulos ES e precisam ser servidos por HTTP.

## Testes

```bash
# portfólio: cenas nos três temas, celular e computador, links, menu, postal e página 404
npm install
npx playwright install chromium
npm test
```

Rodam a cada push no GitHub Actions. Cada push na `main` publica o site.

```bash
# API Java
cd codigo/locadora-api
./mvnw test
```

Para rodar a API contra o PostgreSQL local, defina a senha por variável de ambiente (ela não fica mais no repositório):

```bash
DB_PASSWORD=sua-senha ./mvnw spring-boot:run   # DB_URL e DB_USER também podem ser sobrescritos
```

Os valores monetários passaram de `float` para `BigDecimal` (`numeric(12,2)`). Num banco criado antes dessa mudança, o `ddl-auto=update` do Hibernate não altera o tipo das colunas existentes; recrie o banco de desenvolvimento ou rode um `ALTER TABLE ... TYPE numeric(12,2)` nas colunas de valor.

## Licença

Código (HTML, CSS, JS, `lab/`, `demo/`, `codigo/`): [MIT](LICENSE). Textos, capturas de tela e imagens do portfólio: todos os direitos reservados. Bibliotecas de terceiros em `demo/nexo/vendor/` e as fontes em `fontes/` e `old/assets/fonts/` (OFL) mantêm as próprias licenças.
