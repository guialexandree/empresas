# Importação e exportação em workers

- A API registra e consulta jobs; o worker de importação e o worker de exportação são processos separados. Não faça download, `COPY` ou geração integral de CSV dentro de uma requisição HTTP.
- Importe ZIP/CSV em fluxo e use PostgreSQL `COPY` para a carga em massa. Publique a competência apenas depois de validar a base. Preserve retentativa e idempotência dos arquivos processados.
- Exporte por streaming. Registre os CNPJs efetivamente exportados no histórico persistente; aplique a exclusão de CNPJs recentes no PostgreSQL e considere apenas jobs concluídos.
- Mudanças de estado de jobs devem respeitar as transições de domínio e as garantias de concorrência. Arquivos parciais não ficam disponíveis para download.
- Não inicie workers nem execute processos em lote de dados sem pedido explícito do usuário. Isso inclui importação, exportação, reprocessamento, backfill, carga/seed e limpeza em massa, seja por API, script, comando manual ou Docker Compose.
- Para validar outras mudanças, não use `docker compose up` de modo que inicie os workers. Inicie apenas os serviços estritamente necessários. A suíte de testes pode usar PostgreSQL sem iniciar workers nem disparar processos em lote.
