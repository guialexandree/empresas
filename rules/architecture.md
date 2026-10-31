# Organização e limites das camadas

- `src/1-domain` contém entidades, modelos, erros, `Guard` e `Validator`. Não coloque nele filtros HTTP, SQL, DTOs ou lógica de infraestrutura.
- `src/2-application` contém Commands, Queries, Handlers, validadores e DTOs de entrada. Organize por módulo e caso de uso; não reúna operações distintas em arquivos genéricos de use cases.
- DTOs e classes de filtros de entrada ficam na pasta do caso de uso que os recebe, como `get-empresas/get-empresas.filters.ts` e `get-estabelecimentos/get-estabelecimentos.filters.ts`.
- `src/3-infra` contém TypeORM, `IUnitOfWork`, mappers, migrations, consultas SQL, agendadores e processadores de jobs. Entidades TypeORM descrevem apenas tabelas, colunas e relações.
- `src/4-presentation` contém controllers, guards e configuração HTTP. `src/5-test` contém os testes.
- O catálogo de empresas e estabelecimentos é somente leitura na API. O processador de importação carrega os registros oficiais; não adicione `POST` ou `PATCH` nesses controllers sem nova decisão do usuário.
- A API cria e consulta jobs de importação e exportação. Agendadores em `src/3-infra` executam os processadores em segundo plano, fora da requisição HTTP.
- Não introduza Repository próprio, conversão genérica de nomes de campos, lista de nomes de campos como substituta de DTO, nem código equivalente a `catalog.use-cases.ts`.
- Quando o retorno de um Command ou Query tem uma única propriedade, declare o tipo inline e retorne um objeto literal diretamente, como `Command<{ id: string }>` e `return { id }`; não crie DTO, interface ou classe de resposta só para esse campo.
- Em classes com decorators (entidades TypeORM, DTOs e controllers), coloque cada decorator em sua própria linha e a declaração decorada na linha seguinte. Separe propriedades e métodos com uma linha em branco; não compacte declarações na mesma linha só porque o Prettier permite.
- Separe etapas distintas de um método com linhas em branco. Use chaves em condicionais que envolvem chamadas em várias linhas; mantenha a estrutura visível mesmo quando o Prettier aceita uma forma compacta.
