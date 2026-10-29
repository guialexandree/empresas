# Controllers e HTTP

- Controllers em `src/4-presentation/controllers/<módulo>/` definem rotas, recebem DTOs/parâmetros, aplicam guards e delegam ao `QueryBus` ou `ValidatingCommandBus`. Não coloque regra de domínio, persistência ou geração de arquivos no controller. Uma rota de download pode transmitir um arquivo já concluído.
- Mantenha `GET /companies`, `GET /companies/:cnpjBasico`, `GET /establishments` e `GET /establishments/:cnpj` como rotas de consulta. Não crie rotas manuais de escrita para o catálogo sem pedido explícito.
- Proteja as rotas administrativas de importação, exportação e histórico com `AdminGuard` e documente a exigência no Swagger. As consultas do catálogo são públicas na configuração atual.
- Use DTOs explícitos para corpos e filtros HTTP. Faça o controller apenas transformar a entrada necessária para criar o Command ou a Query.
- O tratamento global de exceções fica em `src/3-infra/middlewares/http-exception-response.ts` e é registrado em `src/main.ts`. Não defina filtros de exceção dentro de `main.ts`.
