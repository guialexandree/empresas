# API de CNPJs

API NestJS para importar competências dos Dados Abertos do CNPJ, consultar empresas e estabelecimentos e gerar exportações CSV assíncronas com histórico persistente.

## Executar

Requer Docker e Docker Compose.

```bash
cp .env.example .env
# Defina DATABASE_PASSWORD e ADMIN_API_KEY em .env
docker compose up --build -d
```

O Compose executa as migrações antes de iniciar a API e os dois workers. A documentação Swagger fica em `http://localhost:3000/docs`. A porta pode ser alterada por `PORT`.

As migrações ficam em `src/3-infra/migrations`, uma por tabela. Em bases criadas pelas duas migrações antigas, o comando de migração atualiza apenas o histórico aplicado; os dados existentes são preservados.

As rotas de importação, exportação e histórico exigem o cabeçalho `x-admin-key` com o valor de `ADMIN_API_KEY`. As consultas de empresas e estabelecimentos são públicas nesta versão.

## Importar uma competência

Coloque os ZIPs no volume `imports` do Compose ou forneça URLs HTTPS do domínio `arquivos.receitafederal.gov.br`. Envie um arquivo de cada vez na lista; o worker processa todos os arquivos de empresas antes dos de estabelecimentos.

```http
POST /imports
x-admin-key: <ADMIN_API_KEY>
Content-Type: application/json

{
  "competencia": "2026-10",
  "files": [
    { "type": "companies", "location": "Empresas0.zip" },
    { "type": "establishments", "location": "Estabelecimentos0.zip" }
  ]
}
```

Inclua **todos** os ZIPs de empresas e estabelecimentos da competência no manifesto. O worker lê ZIP e CSV em fluxo, carrega cada arquivo por `COPY` e valida contagens e vínculos antes de publicar a nova competência. O estado pode ser consultado por `GET /imports/:id`; falhas podem ser repetidas em `POST /imports/:id/retry`. `POST /imports/rollback/:competencia` republica uma competência concluída que ainda esteja armazenada.

O layout de colunas segue os [metadados oficiais do CNPJ](https://www.gov.br/receitafederal/dados/cnpj-metadados.pdf): CSV separado por ponto e vírgula, sete campos para empresas e trinta para estabelecimentos. Arquivos locais devem ficar em `IMPORT_DIR` e ser referidos apenas pelo nome do ZIP.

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

`POST /exports` recebe os mesmos filtros, `format: "CSV"` e, opcionalmente, `columns`. O job fixa a competência e a data de referência ao iniciar. Jobs de exportação são serializados por uma trava do PostgreSQL; somente histórico de jobs concluídos exclui CNPJs na janela pedida. Consulte o estado em `GET /exports/:id`, os itens em `GET /exports/:id/items`, o histórico global de um CNPJ em `GET /export-history/:cnpj` e o arquivo em `GET /exports/:id/download`. `POST /exports/:id/cancel` e `POST /exports/:id/retry` controlam o job.

Arquivos parciais não são expostos. `EXPORT_RETENTION_DAYS` remove arquivos concluídos antigos; os itens do histórico permanecem no PostgreSQL.

## Capacidade e operação

Os dados oficiais são versionados por competência e o ponteiro da base publicada muda numa transação. O histórico de exportações não depende desse ponteiro. Tabelas locais de versões anteriores permanecem no banco para preservar seus dados, mas não participam das consultas. Reserve armazenamento para a competência publicada, uma competência nova, uma competência de rollback, índices, WAL, arquivos temporários e CSVs. Como ponto de partida, planeje **ao menos quatro vezes** o tamanho medido de uma competência completa e ajuste com `pg_total_relation_size`, volume de WAL e tamanho das exportações reais.

Os filtros principais têm índices em PostgreSQL. Consultas sem filtros e `COUNT(*)` exato podem ser caras em dezenas de milhões de linhas; monitore o plano com `EXPLAIN (ANALYZE, BUFFERS)` e configure limites de tempo e recursos conforme a infraestrutura. As consultas HTTP ainda usam paginação por deslocamento; para percorrer páginas muito profundas, use exportação por streaming até uma API de cursor ser adicionada. Não há descoberta automática de ZIPs, prévia assíncrona nem limpeza automática de competências antigas nesta versão.

## Verificação

```bash
npm ci
npm run lint
npm run typecheck
npm run build
npm test
docker compose run --rm -e TEST_DATABASE=1 -v "$PWD:/work" -w /work api npm test
```

O último comando executa também a integração PostgreSQL em transação e desfaz os dados de teste ao terminar.
