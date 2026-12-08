# Controllers e HTTP

- Controllers em `src/4-presentation/controllers/<módulo>/` definem rotas, recebem DTOs/parâmetros, aplicam guards e delegam ao `QueryBus` ou `ValidatingCommandBus`. Não coloque regra de domínio, persistência ou geração de arquivos no controller. Uma rota de download pode transmitir um arquivo já concluído.
- Mantenha `GET /companies`, `GET /companies/:cnpjBasico`, `GET /establishments` e `GET /establishments/:cnpj` como rotas de consulta. Não crie rotas manuais de escrita para o catálogo sem pedido explícito.
- Proteja as rotas administrativas de importação e exportação com `AdminGuard` e documente a exigência no Swagger. As consultas do catálogo são públicas na configuração atual.
- Documente cada rota com `@ApiOperation` e a resposta HTTP correspondente (`@ApiOkResponse` ou `@ApiCreatedResponse`); declare formatos especiais com `@ApiConsumes` ou `@ApiProduces`. Veja `src/4-presentation/controllers/exportacao/exportacao.controller.ts`.
- `GET /exports/:id/download` transmite o arquivo concluído no formato salvo no job: CSV como `text/csv` e TXT como `text/plain`, com extensão correspondente. O TXT contém somente um CNPJ por linha.
- Use DTOs explícitos quando `@Body()` tiver mais de um campo e para filtros HTTP. Para um único campo, use `@Body('<campo>')` e passe o valor ao Command. Faça o controller apenas transformar a entrada necessária para criar o Command ou a Query.
- Em rotas paginadas, receba `@Query()` como DTO que herda de `PaginationQueryFilters` e passe esse DTO à Query; veja `degas-api/src/4-presentation/controllers/empresa/cliente/cliente.controller.ts`. Não converta `pagina` ou `tamanhoPagina` manualmente no controller.
- O tratamento global de exceções fica em `src/3-infra/middlewares/http-exception-response.ts` e é registrado em `src/main.ts`. Não defina filtros de exceção dentro de `main.ts`.
