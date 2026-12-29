# lucasrikelmi.dev

Portfólio de **Lucas Rikelmi**, publicado em [lucasrikelmi.dev](https://lucasrikelmi.dev).
Site estático (HTML, CSS e JS), sem build na publicação e sem dependências de CDN: fontes e bibliotecas são servidas pelo próprio site.

O projeto principal apresentado aqui, o **Candeia** (geocodificação de endereços brasileiros a partir do CNEFE 2022), vive no próprio repositório: [github.com/LucasRikelmi/candeia](https://github.com/LucasRikelmi/candeia), pacote [`candeia` no npm](https://www.npmjs.com/package/candeia), [demo](https://candeia.lucasrikelmi.dev/exemplo/) e [índice de dados](https://dados.lucasrikelmi.dev). O `demo/nexo/js/geo_core.js` deste repositório é a versão original do motor, mantida só para o playground da página inicial.

## Conteúdo

| Caminho | O que é |
|---|---|
| `index.html` | Página do portfólio |
| `assets/css/base.css` | Tokens de cor (claro/escuro) e de movimento, tipografia em `rem`, seletor de tema e efeitos compartilhados |
| `assets/js/site.js` | Tema (sistema / claro / escuro), menu mobile, holofote no hover e revelação ao rolar |
| `assets/js/geo-playground.js` | Playground que roda o `demo/nexo/js/geo_core.js` sobre a cidade fictícia de `assets/js/geo-town.js` |
| `demo/nexo/` | **NEXO**: demo navegável de um sistema de gestão de operações de campo (100% no navegador, dados cifrados, PDFs, mapas KML). Dados fictícios. |
| `demo/locadora/` | **Locadora**: front-end do projeto Java com a API Spring simulada no navegador, incluindo o teste de concorrência. |
| `codigo/locadora-api/` | Código-fonte da API (Java 17, Spring Boot 3, JPA, PostgreSQL, testes com JUnit 5 + H2). |
| `lab/cpu/` | **Simulador RV32**: CPU, cache L1, barramento, DMA e interrupções ciclo a ciclo. Núcleo em TypeScript em `src/` (sem DOM), compilado para `js/core/`; interface em `js/ui/`. |

## Rodar localmente

```bash
python3 -m http.server 8000
```

Abra `http://localhost:8000`. As demos e o simulador usam módulos ES e precisam ser servidos por HTTP.

## Testes

```bash
# Simulador (Node 22.18+, que executa TypeScript direto)
cd lab/cpu && npm ci && npm run check && npm test

# API Java
cd codigo/locadora-api
./mvnw test
```

Para rodar a API contra o PostgreSQL local, defina a senha por variável de ambiente (ela não fica mais no repositório):

```bash
DB_PASSWORD=sua-senha ./mvnw spring-boot:run   # DB_URL e DB_USER também podem ser sobrescritos
```

Os valores monetários passaram de `float` para `BigDecimal` (`numeric(12,2)`). Num banco criado antes dessa mudança, o `ddl-auto=update` do Hibernate não altera o tipo das colunas existentes; recrie o banco de desenvolvimento ou rode um `ALTER TABLE ... TYPE numeric(12,2)` nas colunas de valor.

### Núcleo do simulador

O GitHub Pages publica os arquivos do repositório como estão, então o JavaScript gerado em `lab/cpu/js/core/` também é versionado. Edite só `lab/cpu/src/` e rode `npm run build` antes do commit; o CI recompila e falha se os dois não baterem.

## Movimento

Tokens em `assets/css/base.css`. Anima-se só `transform` e `opacity`.

| Token | Valor | Uso |
|---|---|---|
| `--dur-fast` | 160 ms | cor, borda, hover |
| `--dur-base` | 280 ms | translate de botão, menu, crossfade de galeria |
| `--dur-slow` | 600 ms | reveal ao rolar, pino do mapa, barras |
| `--ease-out` | `cubic-bezier(.2,.7,.1,1)` | padrão: entrada e resposta a input |
| `--ease-in-out` | `cubic-bezier(.65,0,.35,1)` | troca de estado no lugar (aba, cor, tema) |
| `--ease-emph` | `cubic-bezier(.16,1,.3,1)` | só o que precisa chamar atenção (hero, barras do laboratório) |

O reveal entra em sequência entre irmãos (60 ms por passo, no máximo 5). Com `prefers-reduced-motion: reduce`, o deslocamento some e fica só um fade curto.

## Licença

Código (HTML, CSS, JS, `lab/`, `demo/`, `codigo/`): [MIT](LICENSE). Textos, capturas de tela e imagens do portfólio: todos os direitos reservados. Bibliotecas de terceiros em `demo/nexo/vendor/` e as fontes em `assets/fonts/` (OFL) mantêm as próprias licenças.
