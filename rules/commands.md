# Commands e validadores

- Use Commands para mudanças de estado de importação e exportação. Um caso de uso fica em `src/2-application/<módulo>/commands/<ação>/`, com Command, Handler, Validator e DTO explícito quando houver corpo HTTP.
- Associe o validator ao Command com `@CommandValidator`. O controller executa o Command por `ValidatingCommandBus`.
- Valide formato e pré-condições no validator. Quando depender do banco, use regra assíncrona (`mustAsync` ou `mustExistAsync`) e uma consulta específica do agregado. As invariantes continuam na entidade de domínio com `Guard` e `Validator`.
- Não coloque no Handler erros de pré-condição conhecidos antes da escrita; o validator responde por eles. Uma verificação após escrita condicional pode proteger contra mudança concorrente de estado.
- O Handler orquestra: obtém dados necessários, chama `Entidade.criar(...)` ou `Entidade.restaurar(...)` quando houver regra de domínio, aplica um método específico da entidade e persiste pelo mapper e `IUnitOfWork.manager`. Use transação para alterações que precisam ser atômicas.
- Não instancie entidade TypeORM no Command para representar regra de negócio. `manager.getRepository(EntidadeTypeOrm)` é uma operação do TypeORM, não uma classe Repository do projeto.
- Quando a resposta contém apenas um identificador, retorne um objeto literal como `{ id }`; não crie classe de resposta só para isso.
- Não crie Commands para criar ou atualizar manualmente empresas e estabelecimentos. Eles são carregados pela importação e expostos por Queries.
