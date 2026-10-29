# Queries, filtros e paginação

- Nomes de Queries e Handlers de leitura começam com `Get`. Mantenha cada operação em seu próprio diretório em `src/2-application/<módulo>/queries/`.
- Queries não alteram estado. Leia pelo `IUnitOfWork.manager.query(...)` ou pela API do TypeORM necessária ao caso; use parâmetros para valores recebidos do usuário.
- Entrada e validação dos filtros de catálogo ficam na aplicação. Monte a leitura com `manager.getRepository(...).createQueryBuilder(...)` no handler, como no projeto de referência. Reutilize apenas a aplicação explícita dos filtros em `src/3-infra/database/typeorm/catalog-filters.ts`; não crie uma pasta `database/queries` nem um gerador de SQL do catálogo.
- Empresas e estabelecimentos consultam somente a competência oficial publicada. Não misture tabelas locais antigas aos resultados nem retorne um agregado de domínio como resposta HTTP.
- Para listas paginadas do catálogo, mantenha `lista`, `pagina`, `tamanhoPagina` e `totalRegistros`, com o limite de página definido no DTO/validador de entrada. Uma Query de detalhe retorna o registro solicitado ou um erro de ausência.
- Aplique filtros, contagem e exclusão por histórico no PostgreSQL. Evite carregar a base ou o histórico inteiro em memória, consultas N+1 e concatenação de valores de usuário em SQL.
