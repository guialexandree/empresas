# Organização e limites das camadas

- `src/1-domain` contém entidades, modelos, erros, `Guard` e `Validator`. Não coloque nele filtros HTTP, SQL, DTOs ou lógica de infraestrutura.
- `src/2-application` contém Commands, Queries, Handlers, validadores e DTOs de entrada. Organize por módulo e caso de uso; não reúna operações distintas em arquivos genéricos de use cases.
- `src/3-infra` contém TypeORM, `IUnitOfWork`, mappers, migrations, consultas SQL e processadores dos workers. Entidades TypeORM descrevem apenas tabelas, colunas e relações.
- `src/4-presentation` contém controllers, guards e configuração HTTP. `src/5-test` contém os testes.
- O catálogo de empresas e estabelecimentos é somente leitura na API. O worker de importação carrega os registros oficiais; não adicione `POST` ou `PATCH` nesses controllers sem nova decisão do usuário.
- A API cria e consulta jobs de importação e exportação. O processamento pesado ocorre nos workers, fora da requisição HTTP.
- Não introduza Repository próprio, conversão genérica de nomes de campos, lista de nomes de campos como substituta de DTO, nem código equivalente a `catalog.use-cases.ts`.
- Em classes com decorators (entidades TypeORM, DTOs e controllers), coloque cada decorator em sua própria linha e a declaração decorada na linha seguinte. Separe propriedades e métodos com uma linha em branco; não compacte declarações na mesma linha só porque o Prettier permite.
