# CNEFE Brasil no Power BI

Relatório de quatro páginas sobre obras, apartamentos, escolas e saúde, e endereços sem número nos 5.570 municípios do Censo 2022.

- `medidas.tmdl`: relações do modelo em estrela e 25 medidas DAX, no formato da Exibição TMDL do Power BI.
- `gera-relatorio.js`: descreve as páginas em PBIR e monta um `.pbix` ligado a um modelo já publicado.
- `brasil.svg`: contorno do país e dos estados, usado como fundo do mapa. Os eixos do gráfico são longitude e latitude fixas, então a imagem fica alinhada aos pontos.
- `../dados/*.csv`: tabelas lidas pelo Power Query.

Fontes: IBGE, CNEFE, Censo Demográfico e malha municipal de 2022.
