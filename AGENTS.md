# Instruções do projeto

Este arquivo é o ponto de entrada para agentes que trabalham neste repositório. Antes de alterar código, leia `rules/architecture.md`, a regra temática correspondente em `rules/` e os arquivos atuais. Os documentos registram o padrão desejado; não presumem que todo código existente já o cumpra.

## Regras por área

| Área | Arquivo |
| --- | --- |
| Organização e limites das camadas | [rules/architecture.md](rules/architecture.md) |
| Commands e validadores | [rules/commands.md](rules/commands.md) |
| Queries, filtros e paginação | [rules/queries.md](rules/queries.md) |
| Controllers e HTTP | [rules/controllers.md](rules/controllers.md) |
| Entidades e regras de domínio | [rules/domain.md](rules/domain.md) |
| Mapeamento e banco de dados | [rules/database.md](rules/database.md) |
| Testes de domínio e verificação | [rules/domain-tests.md](rules/domain-tests.md) |
| Importação e exportação em workers | [rules/workers.md](rules/workers.md) |

## Contexto que vale para todas as áreas

- O projeto de referência é `/home/gzn/Área de trabalho/projetos/zgerador/zgenerate-api`. Consulte suas convenções quando necessário. Não altere esse projeto.
- `plano.md` registra o objetivo inicial, mas contém decisões superadas. Siga as instruções mais recentes do usuário e as regras atuais deste repositório. Em especial, empresas e estabelecimentos entram pela importação e têm apenas rotas de consulta.
- Use o alias `@/` para imports internos de `src`. Mantenha cada Command, Query, Handler e Validator no módulo e caso de uso correspondente.
- Não crie classes próprias de Repository. A persistência usa `IUnitOfWork.manager`, inclusive `getRepository` do TypeORM quando adequado.
- Execute testes somente depois de concluir as alterações. Não inicie workers nem execute processos em lote de dados sem pedido explícito do usuário. Veja `rules/workers.md` para o alcance dessa restrição.

## Como atualizar estas regras

Edite o arquivo temático quando uma convenção mudar. Crie outro arquivo em `rules/` para uma área nova e adicione seu link à tabela. Escreva regras verificáveis, com o caminho ou exemplo relevante; evite repetir a mesma regra em vários arquivos. Se uma regra proposta contrariar uma decisão recente do usuário, confirme a decisão antes de registrá-la.
