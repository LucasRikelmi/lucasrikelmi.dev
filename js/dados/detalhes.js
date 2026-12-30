// Conteúdo das janelas "Por dentro"
export const DETALHES = {
  candeia: {
    titulo: "Candeia por dentro",
    itens: [
      "Os 18,2 GB de CSV do Censo viram um índice comprimido por município. Em cidade grande, o navegador baixa só a fatia da rua pedida, e a pior consulta fica perto de 1,3 MB.",
      "A busca separa as ruas por palavra do nome antes de comparar. Bairro e CEP desempatam ruas de mesmo nome.",
      "No teste com 14 mil endereços de 104 municípios que não serviram de ajuste, 96% dos que têm número caem a até 100 m. Contando os sem número, são 74,3%. Os endereços vêm do próprio Censo, então o teste não mede rua que o Censo não tem.",
      "Todo pull request roda esse teste e falha se algum grupo cair mais de 1 ponto.",
    ],
    codigo:
      'import { criarGeocodificador } from "candeia";\n\nconst geo = criarGeocodificador({\n  base: "https://dados.lucasrikelmi.dev/cnefe2022/v1/",\n});\nconst r = await geo.geocodificar("av t63 1200", {\n  municipio: "5208707", // código IBGE de Goiânia\n  bairro: "setor bueno",\n});\n// r.metodo → "interpolacao"\n// r.raio   → 17',
  },
  locadora: {
    titulo: "Locadora por dentro",
    itens: [
      "API em Java 17 com Spring Boot 3 e PostgreSQL, telas em React e TypeScript, no ar na Azure com Docker.",
      "O preço é calculado no servidor, em decimal exato. O navegador só mostra.",
      "Três perfis de acesso, conferidos na API a cada requisição. Senhas guardadas com BCrypt.",
      "Para testar: operador ou gestor, senha locadora-demo. Os dados são fictícios e voltam ao original toda madrugada.",
    ],
    codigo:
      '// SELECT ... FOR UPDATE: só um contrato é fechado.\n@Lock(LockModeType.PESSIMISTIC_WRITE)\n@Query("select v from Veiculo v where v.id = :id")\nOptional<Veiculo> findByIdParaAtualizacao(@Param("id") Long id);',
  },
  simulador: {
    titulo: "Simulador por dentro",
    itens: [
      "CPU RISC-V (parte do RV32I) com cache, barramento disputado, DMA em rajada e interrupções, contados ciclo a ciclo.",
      "Os números desta página saem do próprio simulador, copiando 256 bytes dos dois jeitos.",
      "Núcleo em TypeScript testado à parte da interface, que é em Angular.",
    ],
    codigo:
      "; a cópia feita pela CPU\nloop:\n    lw   t0, 0(a0)\n    sw   t0, 0(a1)\n    addi a0, a0, 4\n    addi a1, a1, 4\n    addi a2, a2, -1\n    bnez a2, loop",
  },
  benigno: {
    titulo: "Benigno por dentro",
    itens: [
      "Projeto acadêmico em equipe, na PUC Goiás. Fiz o front-end e parte da arquitetura. A API é de outra pessoa da equipe.",
      "Cinco perfis: colaborador, gestor, RH, diretoria e administração. Cada um vê só o que lhe cabe.",
      "HTML, CSS e JavaScript sem framework, com módulos e uma camada única de acesso à API.",
      "Na demonstração, a API é simulada no navegador e os dados são fictícios.",
    ],
  },
  nexo: {
    titulo: "NEXO por dentro",
    itens: [
      "A senha vira chave com Argon2id, e a base é cifrada com AES-256-GCM antes de ser gravada no navegador.",
      "Importa CSV de milhões de linhas em pedaços, sem travar a aba.",
      "Gera cinco tipos de documento em PDF. O leitor de endereços do NEXO deu origem ao Candeia.",
      "Na demonstração, empresas, pessoas e documentos são inventados.",
    ],
    codigo:
      'const bytes = await hashwasm.argon2id({\n  password: senha, salt,\n  iterations: this._ARGON2_ITERACOES,\n  memorySize: this._ARGON2_MEMORIA_KIB,\n  hashLength: 32, outputType: "binary",\n});',
  },
  brasil: {
    titulo: "Brasil em pontos por dentro",
    itens: [
      "Python e DuckDB somam os 111 milhões de registros por município. O total de 106.814.877 endereços é igual ao publicado pelo IBGE.",
      "O mapa é canvas e JavaScript puro, com os 5.570 municípios.",
      "No Power BI, o mesmo conjunto tem 25 medidas em DAX e filtro cruzado entre as páginas.",
      "Em Aparecida de Goiânia, onde moro, 98,9% dos endereços do cadastro não têm número: lá a porta tem quadra e lote. Por isso o Candeia lê os dois.",
      "Obra aqui é edificação em construção ou reforma no momento da visita do Censo.",
    ],
  },
};
