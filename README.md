# API de CNPJs

API NestJS para importar competências dos Dados Abertos do CNPJ, consultar empresas e estabelecimentos e gerar exportações CSV assíncronas com histórico persistente.

## Executar

Requer Docker e Docker Compose.

```bash
cp .env.example .env
# Defina DATABASE_PASSWORD e ADMIN_API_KEY em .env
docker compose up --build -d postgres migrate api
```

O Compose executa as migrações antes de iniciar a API. A própria API agenda importações e exportações pendentes a cada cinco segundos. A documentação Swagger fica em `http://localhost:3000/docs`. A porta pode ser alterada por `PORT`.

As migrações ficam em `src/3-infra/migrations`, uma por tabela, e são executadas pela CLI do TypeORM com `dist/3-infra/database/data-source.js`. Com o PostgreSQL ativo no Compose, rode apenas as migrações com `docker compose run --rm --no-deps migrate`. Em uma instalação local com banco acessível, execute `npm run build` e `npm run migration:run`.

As rotas de importação, exportação e histórico exigem o cabeçalho `x-admin-key` com o valor de `ADMIN_API_KEY`. As consultas de empresas e estabelecimentos são públicas nesta versão.

## Importar uma competência

Baixe o ZIP externo e envie-o pela rota de importação. Ele deve conter os ZIPs `Empresas*.zip` e `Estabelecimentos*.zip`, como no conjunto da Receita. A API grava o arquivo no volume `imports`, descobre as entradas internas e registra o job. Ela não busca arquivos na Receita.

```bash
curl -X POST http://localhost:3000/imports \
  -H "x-admin-key: <ADMIN_API_KEY>" \
  -F "competencia=2026-10" \
  -F "file=@CNPJ-2026-10.zip;type=application/zip"
```

Depois de registrar o job, o agendador da API inicia o processamento em segundo plano. O processador carrega primeiro os ZIPs internos de empresas e depois os de estabelecimentos. Ele lê ZIP e CSV em fluxo, carrega cada arquivo por `COPY` e valida contagens e vínculos antes de publicar a nova competência. O ZIP externo permanece no volume para permitir retentativas. Consulte o estado em `GET /imports/:id`; falhas podem ser repetidas em `POST /imports/:id/retry`. `POST /imports/rollback/:competencia` republica uma competência concluída que ainda esteja armazenada.

O layout de colunas segue os [metadados oficiais do CNPJ](https://www.gov.br/receitafederal/dados/cnpj-metadados.pdf): CSV separado por ponto e vírgula, sete campos para empresas e trinta para estabelecimentos. Reserve espaço em `IMPORT_DIR` para o ZIP externo completo; o upload é gravado em disco, sem carregar o arquivo na memória da API.

## Consultar e exportar

`GET /companies` e `GET /establishments` aceitam filtros combinados, `pagina` e `tamanhoPagina` (máximo 100). A resposta segue o projeto de referência: `lista`, `pagina`, `tamanhoPagina` e `totalRegistros`. `GET /companies/:cnpjBasico` e `GET /establishments/:cnpj` buscam registros individuais. O catálogo é somente leitura; os registros entram pelo worker de importação.

```http
POST /exports/preview
x-admin-key: <ADMIN_API_KEY>
Content-Type: application/json

{
  "filters": { "uf": "SP", "porte": ["01", "03"] },
  "excludeExportedWithinDays": 30
}
```

`POST /exports` recebe os mesmos filtros, `format: "CSV"` e `columns` com os nomes das colunas desejadas, na ordem do CSV. O agendador da API inicia o job em segundo plano e fixa a competência e a data de referência ao iniciar. Jobs de exportação são serializados por uma trava do PostgreSQL; somente histórico de jobs concluídos exclui CNPJs na janela pedida. Consulte o estado em `GET /exports/:id`, os itens em `GET /exports/:id/items` e o arquivo em `GET /exports/:id/download`. `POST /exports/:id/cancel` e `POST /exports/:id/retry` controlam o job.

Arquivos parciais não são expostos. `EXPORT_RETENTION_DAYS` remove arquivos concluídos antigos; os itens do histórico permanecem no PostgreSQL.

Os agendadores de importação e exportação são independentes. Cada um executa um job por vez em cada instância da API; as travas do PostgreSQL impedem que instâncias diferentes processem o mesmo tipo de job simultaneamente. O processamento usa CPU, memória e conexões do mesmo container da API; dimensione os recursos da API para a carga esperada.

## Capacidade e operação

Os dados oficiais são versionados por competência e o ponteiro da base publicada muda numa transação. O histórico de exportações não depende desse ponteiro. Tabelas locais de versões anteriores ainda fazem parte do esquema, mas não participam das consultas. Reserve armazenamento para a competência publicada, uma competência nova, uma competência de rollback, índices, WAL, arquivos temporários e CSVs. Como ponto de partida, planeje **ao menos quatro vezes** o tamanho medido de uma competência completa e ajuste com `pg_total_relation_size`, volume de WAL e tamanho das exportações reais.

Os filtros principais têm índices em PostgreSQL. Consultas sem filtros e `COUNT(*)` exato podem ser caras em dezenas de milhões de linhas; monitore o plano com `EXPLAIN (ANALYZE, BUFFERS)` e configure limites de tempo e recursos conforme a infraestrutura. As consultas HTTP ainda usam paginação por deslocamento; para percorrer páginas muito profundas, use exportação por streaming até uma API de cursor ser adicionada. Não há prévia assíncrona nem limpeza automática de competências antigas nesta versão.

## Verificação

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

Execute testes em container apenas quando solicitado explicitamente; eles usam PostgreSQL e são mais custosos.
