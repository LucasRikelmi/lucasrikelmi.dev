# lucasrikelmi.dev

Portfólio de **Lucas Rikelmi**, publicado em [lucasrikelmi.dev](https://lucasrikelmi.dev).
Site estático (HTML, CSS e JS puros), sem build e sem dependências de CDN: fontes e bibliotecas são servidas pelo próprio site.

O projeto principal apresentado aqui, o **Candeia** (geocodificação de endereços brasileiros a partir do CNEFE 2022), vive no próprio repositório: [github.com/LucasRikelmi/candeia](https://github.com/LucasRikelmi/candeia), pacote [`candeia` no npm](https://www.npmjs.com/package/candeia), [demo](https://candeia.lucasrikelmi.dev/exemplo/) e [índice de dados](https://dados.lucasrikelmi.dev). O `demo/nexo/js/geo_core.js` deste repositório é a versão original do motor, mantida só para o playground da página inicial.

## Conteúdo

| Caminho | O que é |
|---|---|
| `index.html` | Página do portfólio |
| `assets/css/camadas.css` | Folha única da página inicial e do 404: cores (claro/escuro), tipografia, cenas e camadas |
| `assets/js/placas.js` | Desenho das camadas em SVG: cada tipo de placa é uma função pequena |
| `assets/js/camadas.js` | Abertura das camadas na rolagem, detalhe de cada camada, filtros da stack e medida do DMA |
| `assets/js/site.js` | Tema (sistema / claro / escuro) e menu mobile |
| `assets/js/geo-playground.js` | Playground que roda o `demo/nexo/js/geo_core.js` sobre a cidade fictícia de `assets/js/geo-town.js` |
| `demo/nexo/` | **NEXO**: demo navegável de um sistema de gestão de operações de campo (100% no navegador, dados cifrados, PDFs, mapas KML). Dados fictícios. |
| `demo/locadora/` | Primeira versão das telas da **Locadora**, com a API simulada no navegador e o teste de concorrência. A versão atual tem [repositório próprio](https://github.com/LucasRikelmi/locadora) e está em [locadora.lucasrikelmi.dev](https://locadora.lucasrikelmi.dev). |
| `lab/cnefe/` | **Brasil aceso**: mapa interativo do CNEFE 2022 nos 5.570 municípios. Os CSV de `dados/` são a base agregada (fonte: IBGE). |
| `codigo/locadora-api/` | Primeira versão da API (Java 17, Spring Boot 3, JPA, PostgreSQL, testes com JUnit 5 + H2). |
| `lab/cpu/` | Redireciona para o **Simulador RV32**, que tem [repositório próprio](https://github.com/LucasRikelmi/simulador-rv32). `js/core/` é uma cópia compilada do núcleo, usada pela página inicial: não edite aqui, gere lá com `npm run build:core`. |

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. As demos usam módulos ES e precisam ser servidos por HTTP.

## Testes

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

## Projeto novo na página

1. Em `index.html`, copie uma `<section class="cena">` e troque os textos. Cada `<li data-placa="...">` é uma camada, de cima para baixo.
2. Use um desenho que já existe em `placas.js` ou escreva outro em `D`: um plano de 200 x 150 e, se precisar, volumes com `caixa()`.
3. Acrescente a sigla do projeto em `NOMES` (`camadas.js`), um botão em `.filtros` e a sigla no `data-p` das tecnologias dele.

## Movimento

- A rolagem controla a abertura das camadas (`--e`, de 0 a 1). Tudo é reversível e um laço só cuida de todos os modelos visíveis; ele dorme quando nada muda.
- O movimento usa `transform` e `opacity`. As três curvas estão no começo de `camadas.css`.
- Com `prefers-reduced-motion: reduce`, as camadas já aparecem abertas e a página não prende a rolagem.
- Sem JavaScript, as camadas viram lista de texto e os links continuam funcionando.

## Licença

Código (HTML, CSS, JS, `lab/`, `demo/`, `codigo/`): [MIT](LICENSE). Textos, capturas de tela e imagens do portfólio: todos os direitos reservados. Bibliotecas de terceiros em `demo/nexo/vendor/` e as fontes em `assets/fonts/` (OFL) mantêm as próprias licenças.
